import { Injectable, NotFoundException, ForbiddenException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkspaceMember, WorkspaceRole } from './workspace-member.entity';
import { Workspace } from './workspace.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class WorkspaceMembersService {
  constructor(
    @InjectRepository(WorkspaceMember)
    private membersRepository: Repository<WorkspaceMember>,
    @InjectRepository(Workspace)
    private workspaceRepository: Repository<Workspace>,
    private usersService: UsersService,
  ) {}

  /**
   * Verificar se o usuário tem acesso ao workspace (é membro ou owner)
   */
  async hasAccess(workspaceId: string, userId: string): Promise<boolean> {
    const workspace = await this.workspaceRepository.findOne({ where: { id: workspaceId } });
    if (!workspace) return false;
    if (workspace.owner_id === userId) return true;

    const member = await this.membersRepository.findOne({
      where: { workspace_id: workspaceId, user_id: userId },
    });
    return !!member;
  }

  /**
   * Obter o cargo do usuário no workspace
   */
  async getMemberRole(workspaceId: string, userId: string): Promise<WorkspaceRole | null> {
    const workspace = await this.workspaceRepository.findOne({ where: { id: workspaceId } });
    if (!workspace) return null;
    if (workspace.owner_id === userId) return WorkspaceRole.OWNER;

    const member = await this.membersRepository.findOne({
      where: { workspace_id: workspaceId, user_id: userId },
    });
    return member?.role || null;
  }

  /**
   * Verificar se o usuário pode gerenciar membros (owner ou admin)
   */
  async canManageMembers(workspaceId: string, userId: string): Promise<boolean> {
    const role = await this.getMemberRole(workspaceId, userId);
    return role === WorkspaceRole.OWNER || role === WorkspaceRole.ADMIN;
  }

  /**
   * Listar todos os membros de um workspace
   */
  async getMembers(workspaceId: string, userId: string): Promise<any[]> {
    // Verificar acesso
    const hasAccess = await this.hasAccess(workspaceId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('Você não tem acesso a este workspace');
    }

    const workspace = await this.workspaceRepository.findOne({
      where: { id: workspaceId },
      relations: ['owner'],
    });

    if (!workspace) {
      throw new NotFoundException('Workspace não encontrado');
    }

    // Buscar membros
    const members = await this.membersRepository.find({
      where: { workspace_id: workspaceId },
      relations: ['user'],
      order: { joined_at: 'ASC' },
    });

    // Montar lista com owner primeiro
    const result = [
      {
        id: 'owner',
        user_id: workspace.owner_id,
        name: workspace.owner.name,
        email: workspace.owner.email,
        role: WorkspaceRole.OWNER,
        joined_at: workspace.created_at,
      },
      ...members.map(m => ({
        id: m.id,
        user_id: m.user_id,
        name: m.user.name,
        email: m.user.email,
        role: m.role,
        joined_at: m.joined_at,
      })),
    ];

    return result;
  }

  /**
   * Adicionar um membro ao workspace por email
   */
  async addMember(
    workspaceId: string,
    requesterId: string,
    email: string,
    role: WorkspaceRole = WorkspaceRole.VIEWER,
  ): Promise<any> {
    // Verificar se o requester pode gerenciar membros
    const canManage = await this.canManageMembers(workspaceId, requesterId);
    if (!canManage) {
      throw new ForbiddenException('Você não tem permissão para adicionar membros');
    }

    // Não permitir atribuir role OWNER
    if (role === WorkspaceRole.OWNER) {
      throw new BadRequestException('Não é possível atribuir o cargo de owner');
    }

    // Buscar o usuário pelo email
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado com este email');
    }

    // Verificar se é o owner
    const workspace = await this.workspaceRepository.findOne({ where: { id: workspaceId } });
    if (workspace.owner_id === user.id) {
      throw new ConflictException('Este usuário já é o dono do workspace');
    }

    // Verificar se já é membro
    const existing = await this.membersRepository.findOne({
      where: { workspace_id: workspaceId, user_id: user.id },
    });
    if (existing) {
      throw new ConflictException('Este usuário já é membro do workspace');
    }

    const member = this.membersRepository.create({
      workspace_id: workspaceId,
      user_id: user.id,
      role,
    });

    const saved = await this.membersRepository.save(member);

    return {
      id: saved.id,
      user_id: user.id,
      name: user.name,
      email: user.email,
      role: saved.role,
      joined_at: saved.joined_at,
    };
  }

  /**
   * Alterar o cargo de um membro
   */
  async updateMemberRole(
    workspaceId: string,
    memberId: string,
    requesterId: string,
    newRole: WorkspaceRole,
  ): Promise<any> {
    const canManage = await this.canManageMembers(workspaceId, requesterId);
    if (!canManage) {
      throw new ForbiddenException('Você não tem permissão para alterar cargos');
    }

    if (newRole === WorkspaceRole.OWNER) {
      throw new BadRequestException('Não é possível atribuir o cargo de owner');
    }

    const member = await this.membersRepository.findOne({
      where: { id: memberId, workspace_id: workspaceId },
      relations: ['user'],
    });

    if (!member) {
      throw new NotFoundException('Membro não encontrado');
    }

    // Admins não podem alterar outros admins (apenas owner pode)
    const requesterRole = await this.getMemberRole(workspaceId, requesterId);
    if (requesterRole === WorkspaceRole.ADMIN && member.role === WorkspaceRole.ADMIN) {
      throw new ForbiddenException('Admins não podem alterar o cargo de outros admins');
    }

    member.role = newRole;
    await this.membersRepository.save(member);

    return {
      id: member.id,
      user_id: member.user_id,
      name: member.user.name,
      email: member.user.email,
      role: member.role,
      joined_at: member.joined_at,
    };
  }

  /**
   * Remover um membro do workspace
   */
  async removeMember(
    workspaceId: string,
    memberId: string,
    requesterId: string,
  ): Promise<void> {
    const canManage = await this.canManageMembers(workspaceId, requesterId);
    if (!canManage) {
      throw new ForbiddenException('Você não tem permissão para remover membros');
    }

    const member = await this.membersRepository.findOne({
      where: { id: memberId, workspace_id: workspaceId },
    });

    if (!member) {
      throw new NotFoundException('Membro não encontrado');
    }

    // Não permitir que admin remova outro admin
    const requesterRole = await this.getMemberRole(workspaceId, requesterId);
    if (requesterRole === WorkspaceRole.ADMIN && member.role === WorkspaceRole.ADMIN) {
      throw new ForbiddenException('Admins não podem remover outros admins');
    }

    await this.membersRepository.remove(member);
  }

  /**
   * Sair de um workspace (o próprio usuário opta por sair)
   */
  async leaveWorkspace(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspaceRepository.findOne({ where: { id: workspaceId } });
    if (workspace.owner_id === userId) {
      throw new BadRequestException('O owner não pode sair do próprio workspace');
    }

    const member = await this.membersRepository.findOne({
      where: { workspace_id: workspaceId, user_id: userId },
    });

    if (!member) {
      throw new NotFoundException('Você não é membro deste workspace');
    }

    await this.membersRepository.remove(member);
  }
}
