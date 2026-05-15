import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class UploadNoteDto {
  @IsString()
  @IsNotEmpty()
  subjectId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  title!: string;
}
