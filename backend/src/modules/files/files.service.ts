import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { File } from './file.entity';
import { NotesService } from '../notes/notes.service';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class FilesService {
  constructor(
    @InjectRepository(File)
    private filesRepository: Repository<File>,
    private notesService: NotesService,
  ) {}

  async upload(
    userId: string,
    noteId: string,
    file: Express.Multer.File,
  ): Promise<File> {
    // Verificar se a nota existe e pertence ao usuário
    await this.notesService.findOne(noteId, userId);

    const fileEntity = this.filesRepository.create({
      filename: file.originalname,
      mimetype: file.mimetype,
      path: file.path,
      note_id: noteId,
      uploaded_by: userId,
    });

    return this.filesRepository.save(fileEntity);
  }

  async findByNote(noteId: string, userId: string): Promise<File[]> {
    await this.notesService.findOne(noteId, userId);
    
    return this.filesRepository.find({
      where: { note_id: noteId },
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<File> {
    const file = await this.filesRepository.findOne({ where: { id } });
    
    if (!file) {
      throw new NotFoundException('Arquivo não encontrado');
    }

    await this.notesService.findOne(file.note_id, userId);
    return file;
  }

  async remove(id: string, userId: string): Promise<void> {
    const file = await this.findOne(id, userId);
    
    // Remover arquivo físico
    try {
      await fs.unlink(file.path);
    } catch (error) {
      console.error('Erro ao remover arquivo físico:', error);
    }

    await this.filesRepository.remove(file);
  }

  async getFilePath(id: string, userId: string): Promise<string> {
    const file = await this.findOne(id, userId);
    return file.path;
  }
}
