import { ArrayNotEmpty, IsArray, IsIn, IsInt, IsOptional, IsString, Min } from "class-validator";

export class GenerateQuizDto {
  @IsString()
  subjectId!: string;

  @IsOptional()
  @IsString()
  noteId?: string;

  @IsIn(["EASY", "MEDIUM", "HARD"])
  difficulty!: "EASY" | "MEDIUM" | "HARD";
}

export class SubmitAttemptDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  answers!: number[];

  @IsOptional()
  @IsInt()
  @Min(0)
  timeTaken?: number;
}
