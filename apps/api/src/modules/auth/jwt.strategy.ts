import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: requiredEnv("JWT_ACCESS_SECRET")
    });
  }

  validate(payload: { sub: string; email: string; name: string; role: "STUDENT" | "ADMIN" }) {
    return { id: payload.sub, email: payload.email, name: payload.name, role: payload.role };
  }
}
