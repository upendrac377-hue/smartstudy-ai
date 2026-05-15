import { IsDateString, IsIn, IsOptional, IsString, MinLength } from "class-validator";

export class CreateSubjectDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  examDate?: string;

  @IsIn(["EASY", "MEDIUM", "HARD"])
  difficultyLevel!: "EASY" | "MEDIUM" | "HARD";
}

export class UpdateSubjectDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  examDate?: string;

  @IsOptional()
  @IsIn(["EASY", "MEDIUM", "HARD"])
  difficultyLevel?: "EASY" | "MEDIUM" | "HARD";
}
