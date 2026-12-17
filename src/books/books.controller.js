import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { resolve } from 'node:path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { uploadCleanup } from '../common/upload-cleanup.interceptor';
import { validationPipe } from '../common/validation.pipe';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { MAX_COVER_SIZE_MB, coverFileOptions } from './upload.config';

const CoverCleanup = uploadCleanup(MAX_COVER_SIZE_MB, 'cover');

@Controller('books')
@Dependencies(BooksService)
export class BooksController {
  constructor(booksService) {
    this.booksService = booksService;
  }

  // ---------- Endpoint publik ----------
  @Get()
  findAll() {
    return this.booksService.findAll();
  }

  @Get(':id')
  @Bind(Param('id'))
  findOne(id) {
    return this.booksService.findOne(id);
  }

  @Get(':id/cover')
  @Bind(Param('id'), Res())
  async showCover(id, response) {
    const book = await this.booksService.findCover(id);
    response.setHeader('Cache-Control', 'no-cache');
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(book.cover_name)}"`,
    );
    return response.sendFile(resolve(book.cover_path));
  }

  // ---------- Endpoint yang wajib login ----------
  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(CoverCleanup, FileInterceptor('cover', coverFileOptions))
  @Bind(Body(validationPipe(CreateBookDto)), UploadedFile())
  create(body, file) {
    return this.booksService.create(body, file);
  }

  // Dipakai ReactJS: POST /api/books/:id dengan _method=PATCH
  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(CoverCleanup, FileInterceptor('cover', coverFileOptions))
  @Bind(Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile())
  updateFromForm(id, body, file) {
    return this.booksService.update(id, body, file);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(CoverCleanup, FileInterceptor('cover', coverFileOptions))
  @Bind(Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile())
  update(id, body, file) {
    return this.booksService.update(id, body, file);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Param('id'))
  remove(id) {
    return this.booksService.remove(id);
  }
}
