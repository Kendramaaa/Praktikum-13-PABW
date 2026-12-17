import {
  ConflictException,
  Dependencies,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { Book } from './book.entity';
import { deleteStoredFile } from './upload.config';

@Injectable()
@Dependencies(getRepositoryToken(Book), ConfigService)
export class BooksService {
  constructor(booksRepository, config) {
    this.booksRepository = booksRepository;
    this.config = config;
  }

  // Bentuk data yang dibaca oleh ReactJS Modul 12
  toResponse(book) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: book.id,
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      year: book.year,
      isbn: book.isbn,
      stock: book.stock,
      description: book.description,
      cover_name: book.cover_name,
      cover_url: book.cover_path ? `${appUrl}/api/books/${book.id}/cover` : null,
      created_at: book.created_at,
      updated_at: book.updated_at,
    };
  }

  async findEntity(id) {
    const book = await this.booksRepository.findOne({ where: { id: Number(id) } });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    return book;
  }

  async assertIsbnAvailable(isbn, exceptId) {
    if (!isbn) return;
    const found = await this.booksRepository.findOne({ where: { isbn } });
    if (found && found.id !== exceptId) {
      throw new ConflictException('ISBN sudah terdaftar');
    }
  }

  async findAll() {
    const books = await this.booksRepository.find({ order: { id: 'DESC' } });
    return books.map((book) => this.toResponse(book));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, file) {
    try {
      await this.assertIsbnAvailable(data.isbn);
    } catch (error) {
      deleteStoredFile(file?.path);
      throw error;
    }

    const book = await this.booksRepository.save(
      this.booksRepository.create({
        title: data.title,
        author: data.author,
        publisher: data.publisher ?? null,
        year: data.year ?? null,
        isbn: data.isbn ?? null,
        stock: data.stock ?? 0,
        description: data.description ?? null,
        cover_name: file ? file.originalname : null,
        cover_path: file ? file.path : null,
      }),
    );
    return this.findOne(book.id);
  }

  async update(id, data, file) {
    let book;
    try {
      book = await this.findEntity(id);
      await this.assertIsbnAvailable(data.isbn, book.id);
    } catch (error) {
      deleteStoredFile(file?.path); // buang file jika request ditolak
      throw error;
    }

    for (const field of ['title', 'author', 'publisher', 'year', 'isbn', 'stock', 'description']) {
      if (data[field] !== undefined) book[field] = data[field];
    }

    if (file) {
      deleteStoredFile(book.cover_path); // ganti sampul lama
      book.cover_name = file.originalname;
      book.cover_path = file.path;
    } else if (data.remove_cover === '1') {
      deleteStoredFile(book.cover_path); // hapus sampul
      book.cover_name = null;
      book.cover_path = null;
    }

    await this.booksRepository.save(book);
    return this.findOne(book.id);
  }

  async remove(id) {
    const book = await this.findEntity(id);
    deleteStoredFile(book.cover_path);
    await this.booksRepository.remove(book);
    return { message: 'Buku berhasil dihapus' };
  }

  async findCover(id) {
    const book = await this.findEntity(id);
    if (!book.cover_path || !existsSync(book.cover_path)) {
      throw new NotFoundException('Sampul buku tidak ditemukan');
    }
    return book;
  }
}
