import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 200 })
  title;

  @Column({ type: 'varchar', length: 150 })
  author;

  @Column({ type: 'varchar', length: 150, nullable: true })
  publisher;

  @Column({ type: 'int', nullable: true })
  year;

  @Column({ type: 'varchar', length: 30, nullable: true, unique: true })
  isbn;

  @Column({ type: 'int', default: 0 })
  stock;

  @Column({ type: 'text', nullable: true })
  description;

  // Nama asli file sampul dan lokasinya di folder uploads
  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_name;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_path;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  // Satu buku dapat dipinjam berkali-kali
  @OneToMany(() => Loan, (loan) => loan.book)
  loans;
}
