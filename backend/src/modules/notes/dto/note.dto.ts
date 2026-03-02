import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateNoteDto {
  @IsNotEmpty()
  title: string;

  @IsOptional()
  content?: string;

  @IsOptional()
  type?: string;

  @IsNotEmpty()
  workspace_id: string;
}

export class UpdateNoteDto {
  @IsOptional()
  title?: string;

  @IsOptional()
  content?: string;
}
