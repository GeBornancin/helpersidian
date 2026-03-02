import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace } from './workspace.entity';
import { WorkspaceMember } from './workspace-member.entity';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';

@Injectable()
export class WorkspaceService {
  constructor(
    @InjectRepository(Workspace)
    private workspaceRepository: Repository<Workspace>,
    @InjectRepository(WorkspaceMember)
    private membersRepository: Repository<WorkspaceMember>,
  ) {}

  async create(userId: string, createWorkspaceDto: CreateWorkspaceDto): Promise<Workspace> {
    const workspace = this.workspaceRepository.create({
      name: createWorkspaceDto.name,
      owner_id: userId,
    });
    return this.workspaceRepository.save(workspace);
  }

  async findAll(userId: string): Promise<any[]> {
    // Workspaces que o usuário é dono
    const ownedWorkspaces = await this.workspaceRepository.find({
      where: { owner_id: userId },
      order: { created_at: 'DESC' },
    });

    // Workspaces onde o usuário é membro
    const memberships = await this.membersRepository.find({
      where: { user_id: userId },
      relations: ['workspace'],
    });

    const sharedWorkspaces = memberships.map(m => ({
      ...m.workspace,
      myRole: m.role,
    }));

    return [
      ...ownedWorkspaces.map(w => ({ ...w, myRole: 'owner' })),
      ...sharedWorkspaces,
    ];
  }

  async findOne(id: string, userId: string): Promise<Workspace> {
    const workspace = await this.workspaceRepository.findOne({
      where: { id },
      relations: ['notes'],
    });

    if (!workspace) {
      throw new NotFoundException('Workspace não encontrado');
    }

    // Verificar se é owner ou membro
    if (workspace.owner_id !== userId) {
      const member = await this.membersRepository.findOne({
        where: { workspace_id: id, user_id: userId },
      });
      if (!member) {
        throw new ForbiddenException('Você não tem acesso a este workspace');
      }
    }

    return workspace;
  }

  async remove(id: string, userId: string): Promise<void> {
    const workspace = await this.workspaceRepository.findOne({ where: { id } });
    
    if (!workspace) {
      throw new NotFoundException('Workspace não encontrado');
    }

    if (workspace.owner_id !== userId) {
      throw new ForbiddenException('Apenas o dono pode deletar o workspace');
    }

    await this.workspaceRepository.remove(workspace);
  }
}
