import { 
  Controller, 
  Get, 
  Post, 
  Param, 
  Delete, 
  UseGuards, 
  Request, 
  UseInterceptors, 
  UploadedFile,
  Query,
  Res,
  BadRequestException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { diskStorage } from 'multer';
import { FilesService } from './files.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Controller('files')
@UseGuards(JwtAuthGuard)
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
      fileFilter: (req, file, cb) => {
        const allowedMimes = [
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/webp',
          'application/vnd.jgraph.mxfile',
          'application/x-drawio',
          'text/xml',
          'application/xml',
        ];
        
        if (allowedMimes.includes(file.mimetype) || file.originalname.endsWith('.drawio')) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Tipo de arquivo não permitido'), false);
        }
      },
    }),
  )
  async uploadFile(
    @Request() req,
    @Query('note_id') noteId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Arquivo não enviado');
    }

    return this.filesService.upload(req.user.userId, noteId, file);
  }

  @Get()
  findByNote(@Request() req, @Query('note_id') noteId: string) {
    return this.filesService.findByNote(noteId, req.user.userId);
  }

  @Get(':id/download')
  async download(@Request() req, @Param('id') id: string, @Res() res: Response) {
    const file = await this.filesService.findOne(id, req.user.userId);
    res.download(file.path, file.filename);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.filesService.remove(id, req.user.userId);
  }
}
