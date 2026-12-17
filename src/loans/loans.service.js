import {
  ConflictException,
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, MoreThan } from 'typeorm';
import { validationError } from '../common/validation.pipe';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

const STATUS_BORROWED = 'Dipinjam';
const STATUS_RETURNED = 'Dikembalikan';

// Mengubah Date menjadi teks YYYY-MM-DD menurut zona waktu server
function formatDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function isValidDate(text) {
  const date = new Date(`${text}T00:00:00`);
  return !Number.isNaN(date.getTime()) && formatDate(date) === text;
}

@Injectable()
@Dependencies(getRepositoryToken(Loan), DataSource)
export class LoansService {
  constructor(loansRepository, dataSource) {
    this.loansRepository = loansRepository;
    this.dataSource = dataSource;
  }

  // Bentuk data yang dibaca oleh ReactJS Modul 12
  toResponse(loan) {
    return {
      id: loan.id,
      user_id: loan.user_id,
      book_id: loan.book_id,
      borrow_date: loan.borrow_date,
      due_date: loan.due_date,
      return_date: loan.return_date,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book
        ? {
            id: loan.book.id,
            title: loan.book.title,
            author: loan.book.author,
            isbn: loan.book.isbn,
          }
        : null,
    };
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true },
    });
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    return loan;
  }

  async findOwnedLoan(id, userId, action) {
    const loan = await this.findEntity(id);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException(`Anda tidak memiliki izin untuk ${action} peminjaman ini`);
    }
    return loan;
  }

  // Hanya peminjaman milik pengguna yang sedang login
  async findAll(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true },
      order: { id: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id, userId) {
    return this.toResponse(await this.findOwnedLoan(id, userId, 'melihat'));
  }

  async create(data, userId) {
    const today = new Date();
    const borrowDate = formatDate(today);
    let dueDate = data.due_date;

    if (dueDate === undefined) {
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      dueDate = formatDate(nextWeek);
    } else if (!isValidDate(dueDate)) {
      throw validationError('due_date', 'Batas pengembalian bukan tanggal yang valid');
    } else if (dueDate < borrowDate) {
      throw validationError('due_date', 'Batas pengembalian tidak boleh sebelum hari ini');
    }

    const book = await this.dataSource.getRepository(Book).findOne({ where: { id: data.book_id } });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');

    const active = await this.loansRepository.findOne({
      where: { user_id: Number(userId), book_id: book.id, status: STATUS_BORROWED },
    });
    if (active) throw new ConflictException('Anda masih meminjam buku ini');

    const loanId = await this.dataSource.transaction(async (manager) => {
      // Kurangi stok hanya jika stok masih ada (aman dari peminjaman bersamaan)
      const result = await manager.decrement(
        Book,
        { id: book.id, stock: MoreThan(0) },
        'stock',
        1,
      );
      if (!result.affected) {
        throw validationError('book_id', 'Stok buku habis');
      }

      const loan = await manager.save(
        manager.create(Loan, {
          user_id: Number(userId),
          book_id: book.id,
          borrow_date: borrowDate,
          due_date: dueDate,
          status: STATUS_BORROWED,
        }),
      );
      return loan.id;
    });

    return this.toResponse(await this.findEntity(loanId));
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId, 'mengubah');
    if (loan.status === STATUS_RETURNED) {
      throw new ConflictException('Buku ini sudah dikembalikan');
    }

    await this.dataSource.transaction(async (manager) => {
      await manager.update(Loan, loan.id, {
        status: data.status,
        return_date: formatDate(new Date()),
      });
      await manager.increment(Book, { id: loan.book_id }, 'stock', 1);
    });

    return this.toResponse(await this.findEntity(loan.id));
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId, 'menghapus');

    await this.dataSource.transaction(async (manager) => {
      // Peminjaman yang belum dikembalikan: stok buku dikembalikan dahulu
      if (loan.status === STATUS_BORROWED) {
        await manager.increment(Book, { id: loan.book_id }, 'stock', 1);
      }
      await manager.delete(Loan, loan.id);
    });

    return { message: 'Peminjaman berhasil dihapus' };
  }
}
