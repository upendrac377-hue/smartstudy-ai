import { Injectable, UnsupportedMediaTypeException } from "@nestjs/common";
import { readFile } from "node:fs/promises";

const ALLOWED_MIME = new Set([
  "text/plain",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);

@Injectable()
export class FileProcessingService {
  assertSupported(mimeType: string) {
    if (!ALLOWED_MIME.has(mimeType)) throw new UnsupportedMediaTypeException("Only PDF, DOCX, and TXT files are supported");
  }

  async extractText(path: string, mimeType: string) {
    this.assertSupported(mimeType);
    if (mimeType === "text/plain") return readFile(path, "utf8");
    const buffer = await readFile(path);
    if (mimeType === "application/pdf") {
      const pdf = (await import("pdf-parse")) as never as { default?: (input: Buffer) => Promise<{ text: string }> };
      const parsed = pdf.default ? await pdf.default(buffer) : { text: buffer.toString("utf8") };
      return parsed.text;
    }
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  chunkText(text: string, size = 1200, overlap = 150) {
    const chunks: string[] = [];
    for (let start = 0; start < text.length; start += size - overlap) {
      chunks.push(text.slice(start, start + size));
    }
    return chunks.filter((chunk) => chunk.trim().length > 0);
  }
}

