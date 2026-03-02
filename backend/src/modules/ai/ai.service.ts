import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { AISummary } from './ai-summary.entity';
import { NotesService } from '../notes/notes.service';
import { FilesService } from '../files/files.service';
import * as fs from 'fs/promises';
import * as xml2js from 'xml2js';

@Injectable()
export class AIService {
  private openai: OpenAI;

  constructor(
    @InjectRepository(AISummary)
    private summaryRepository: Repository<AISummary>,
    private notesService: NotesService,
    private filesService: FilesService,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      console.warn('OPENAI_API_KEY não configurada');
    }
    this.openai = new OpenAI({ apiKey });
  }

  async generateSummary(noteId: string, userId: string): Promise<AISummary> {
    const note = await this.notesService.findOne(noteId, userId);
    const files = await this.filesService.findByNote(noteId, userId);

    let contentToSummarize = `# ${note.title}\n\n${note.content}`;

    // Processar arquivos .drawio
    for (const file of files) {
      if (file.filename.endsWith('.drawio') || file.mimetype.includes('xml')) {
        try {
          const drawioContent = await this.extractDrawioContent(file.path);
          contentToSummarize += `\n\n## Diagrama: ${file.filename}\n${drawioContent}`;
        } catch (error) {
          console.error('Erro ao processar drawio:', error);
        }
      }
    }

    if (contentToSummarize.length < 50) {
      throw new BadRequestException('Conteúdo insuficiente para gerar resumo');
    }

    const summaryText = await this.callOpenAI(contentToSummarize);

    const summary = this.summaryRepository.create({
      note_id: noteId,
      summary_text: summaryText,
    });

    return this.summaryRepository.save(summary);
  }

  async getSummaries(noteId: string, userId: string): Promise<AISummary[]> {
    await this.notesService.findOne(noteId, userId);
    
    return this.summaryRepository.find({
      where: { note_id: noteId },
      order: { created_at: 'DESC' },
    });
  }

  private async extractDrawioContent(filePath: string): Promise<string> {
    try {
      const xmlContent = await fs.readFile(filePath, 'utf-8');
      const parser = new xml2js.Parser();
      const result = await parser.parseStringPromise(xmlContent);

      let extractedText = '';

      // Extrair labels de células (nós e arestas)
      const traverse = (obj: any) => {
        if (obj.mxCell) {
          for (const cell of obj.mxCell) {
            if (cell.$ && cell.$.value) {
              extractedText += `- ${cell.$.value}\n`;
            }
          }
        }
        
        for (const key in obj) {
          if (typeof obj[key] === 'object') {
            traverse(obj[key]);
          }
        }
      };

      traverse(result);

      return extractedText || 'Diagrama sem texto extraível';
    } catch (error) {
      return 'Erro ao processar diagrama';
    }
  }

  private async callOpenAI(content: string): Promise<string> {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'Você é um assistente especializado em resumir conteúdo técnico. Resuma o conteúdo de forma clara e concisa, destacando os pontos principais. Se houver diagramas, explique o fluxo representado.',
          },
          {
            role: 'user',
            content: `Resuma o seguinte conteúdo técnico:\n\n${content}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      return response.choices[0].message.content || 'Resumo não disponível';
    } catch (error) {
      console.error('Erro ao chamar OpenAI:', error);
      throw new BadRequestException('Erro ao gerar resumo com IA');
    }
  }
}
