import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcrypt";
import { createHash } from "node:crypto";
import { PrismaService } from "../../shared/prisma.service";
import { AuditService } from "../../shared/audit.service";

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly audit: AuditService
  ) {}

  async register(email: string, name: string, password: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException("Email is already registered");
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await this.prisma.user.create({ data: { email, name, passwordHash } });
    await this.audit.log({ userId: user.id, action: "auth.register", entity: "User", entityId: user.id });
    return this.issueTokens(user);
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password");
    }
    await this.audit.log({ userId: user.id, action: "auth.login", entity: "User", entityId: user.id });
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string) {
    const payload = await this.jwt.verifyAsync<{ sub: string }>(refreshToken, {
      secret: requiredEnv("JWT_REFRESH_SECRET")
    });
    const tokenHash = await this.hashToken(refreshToken);
    const saved = await this.prisma.refreshToken.findFirst({
      where: { userId: payload.sub, tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true }
    });
    if (!saved) throw new UnauthorizedException("Refresh token is invalid");
    await this.prisma.refreshToken.update({ where: { id: saved.id }, data: { revokedAt: new Date() } });
    return this.issueTokens(saved.user);
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await this.prisma.refreshToken.updateMany({
        where: { userId, tokenHash: await this.hashToken(refreshToken), revokedAt: null },
        data: { revokedAt: new Date() }
      });
    } else {
      await this.prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    }
    await this.audit.log({ userId, action: "auth.logout", entity: "User", entityId: userId });
    return { ok: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, email: true, name: true, role: true, createdAt: true }
    });
    return user;
  }

  async updateProfile(userId: string, data: { name: string; email: string }) {
    const existing = await this.prisma.user.findFirst({
      where: { email: data.email, NOT: { id: userId } }
    });
    if (existing) throw new ConflictException("Email is already registered");
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { name: data.name, email: data.email },
      select: { id: true, email: true, name: true, role: true, createdAt: true }
    });
    await this.audit.log({ userId, action: "auth.profile.update", entity: "User", entityId: userId });
    return user;
  }

  private async issueTokens(user: { id: string; email: string; name: string; role: "STUDENT" | "ADMIN" }) {
    const payload = { sub: user.id, email: user.email, name: user.name, role: user.role };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: requiredEnv("JWT_ACCESS_SECRET"),
      expiresIn: (process.env.JWT_ACCESS_TTL ?? "15m") as never
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: requiredEnv("JWT_REFRESH_SECRET"),
      expiresIn: (process.env.JWT_REFRESH_TTL ?? "30d") as never
    });
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: await this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    });
    return { user: { id: user.id, email: user.email, name: user.name, role: user.role }, accessToken, refreshToken };
  }

  private async hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
  }
}
