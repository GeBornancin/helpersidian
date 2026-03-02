import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity';
import { CreateNoteDto, UpdateNoteDto } from './dto/note.dto';
import { WorkspaceService } from '../workspace/workspace.service';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private notesRepository: Repository<Note>,
    private workspaceService: WorkspaceService,
  ) {}

  async create(userId: string, createNoteDto: CreateNoteDto): Promise<Note> {
    // Verificar se o workspace pertence ao usuário
    await this.workspaceService.findOne(createNoteDto.workspace_id, userId);

    const note = this.notesRepository.create({
      ...createNoteDto,
      created_by: userId,
      content: createNoteDto.content || '',
      type: createNoteDto.type || 'text',
    });
    return this.notesRepository.save(note);
  }

  async findByWorkspace(workspaceId: string, userId: string): Promise<Note[]> {
    // Verificar se o workspace pertence ao usuário
    await this.workspaceService.findOne(workspaceId, userId);

    return this.notesRepository.find({
      where: { workspace_id: workspaceId },
      order: { updated_at: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Note> {
    const note = await this.notesRepository.findOne({
      where: { id },
      relations: ['files', 'summaries'],
    });

    if (!note) {
      throw new NotFoundException('Nota não encontrada');
    }

    // Verificar se o workspace pertence ao usuário
    await this.workspaceService.findOne(note.workspace_id, userId);

    return note;
  }

  async update(id: string, userId: string, updateNoteDto: UpdateNoteDto): Promise<Note> {
    const note = await this.findOne(id, userId);
    
    Object.assign(note, updateNoteDto);
    return this.notesRepository.save(note);
  }

  async remove(id: string, userId: string): Promise<void> {
    const note = await this.findOne(id, userId);
    await this.notesRepository.remove(note);
  }
}
