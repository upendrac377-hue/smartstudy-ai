import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class ChatDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  message!: string;

  @IsOptional()
  @IsString()
  subjectId?: string;

  @IsOptional()
  @IsString()
  sessionId?: string;
}

export class CreateChatSessionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  subjectId?: string;
}
