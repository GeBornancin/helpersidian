import { Controller, Get, Post, Param, UseGuards, Request, Query } from '@nestjs/common';
import { AIService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('summarize/:noteId')
  generateSummary(@Request() req, @Param('noteId') noteId: string) {
    return this.aiService.generateSummary(noteId, req.user.userId);
  }

  @Get('summaries')
  getSummaries(@Request() req, @Query('note_id') noteId: string) {
    return this.aiService.getSummaries(noteId, req.user.userId);
  }
}
