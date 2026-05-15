import { Injectable } from "@nestjs/common";
import { mkdir, copyFile, unlink } from "node:fs/promises";
import { dirname, join } from "node:path";

export interface StoredFile {
  storageKey: string;
  path: string;
}

export interface StorageAdapter {
  save(file: Express.Multer.File, keyPrefix: string): Promise<StoredFile>;
}

@Injectable()
export class LocalStorageService implements StorageAdapter {
  private readonly root = process.env.UPLOAD_DIR ?? "./uploads";

  async save(file: Express.Multer.File, keyPrefix: string): Promise<StoredFile> {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
    const storageKey = join(keyPrefix, `${Date.now()}-${safeName}`).replace(/\\/g, "/");
    const targetPath = join(this.root, storageKey);
    await mkdir(dirname(targetPath), { recursive: true });
    await copyFile(file.path, targetPath);
    await unlink(file.path).catch(() => undefined);
    return { storageKey, path: targetPath };
  }
}
