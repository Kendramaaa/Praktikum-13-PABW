// Mengisi data contoh: npm run seed
import { NestFactory } from '@nestjs/core';
import bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { Book } from './books/book.entity';
import { User } from './users/user.entity';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  const dataSource = app.get(DataSource);
  const users = dataSource.getRepository(User);
  const books = dataSource.getRepository(Book);

  const password = await bcrypt.hash('praktikum123', 10);
  for (const [name, email] of [
    ['Budi Santoso', 'budi@example.com'],
    ['Andi Pratama', 'andi@example.com'],
  ]) {
    if (!(await users.findOneBy({ email }))) {
      await users.save(users.create({ name, email, password }));
    }
  }

  const samples = [
    ['Pemrograman Web Modern', 'Budi Santoso', 'Informatika', 2024, '978-602-0000-001', 5],
    ['Belajar NestJS', 'Andi Pratama', 'Nusantara Press', 2025, '978-602-0000-002', 3],
    ['Basis Data Relasional', 'Siti Rahma', 'Informatika', 2022, '978-602-0000-003', 0],
  ];
  for (const [title, author, publisher, year, isbn, stock] of samples) {
    if (!(await books.findOneBy({ isbn }))) {
      await books.save(
        books.create({ title, author, publisher, year, isbn, stock, description: `Buku contoh: ${title}.` }),
      );
    }
  }

  console.log('Seeder selesai: 2 pengguna (password praktikum123) dan 3 buku contoh.');
  await app.close();
}

seed();
