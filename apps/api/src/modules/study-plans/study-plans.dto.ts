import { IsArray, IsDateString, IsIn, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class GenerateStudyPlanDto {
  @IsString()
  subjectId!: string;

  @IsOptional()
  @IsDateString()
  examDate?: string;

  @IsNumber()
  @Min(0.5)
  hoursPerDay!: number;

  @IsOptional()
  @IsArray()
  weakTopics?: string[];
}

export class UpdateTaskDto {
  @IsIn(["PENDING", "IN_PROGRESS", "COMPLETED"])
  status!: "PENDING" | "IN_PROGRESS" | "COMPLETED";
}
