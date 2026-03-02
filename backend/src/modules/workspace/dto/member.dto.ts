import { IsEmail, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { WorkspaceRole } from '../workspace-member.entity';

export class AddMemberDto {
  @IsEmail({}, { message: 'Email inválido' })
  @IsNotEmpty({ message: 'Email é obrigatório' })
  email: string;

  @IsEnum(WorkspaceRole, { message: 'Cargo inválido' })
  @IsOptional()
  role?: WorkspaceRole = WorkspaceRole.VIEWER;
}

export class UpdateMemberRoleDto {
  @IsEnum(WorkspaceRole, { message: 'Cargo inválido' })
  @IsNotEmpty({ message: 'Cargo é obrigatório' })
  role: WorkspaceRole;
}
