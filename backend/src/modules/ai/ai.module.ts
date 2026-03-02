import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AIService } from './ai.service';
import { AIController } from './ai.controller';
import { AISummary } from './ai-summary.entity';
import { NotesModule } from '../notes/notes.module';
import { FilesModule } from '../files/files.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AISummary]),
    NotesModule,
    FilesModule,
  ],
  controllers: [AIController],
  providers: [AIService],
})
export class AIModule {}
