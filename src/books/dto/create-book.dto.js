import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

// Menghapus spasi di awal dan akhir teks
const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class CreateBookDto {
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title;

  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  author;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  publisher;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Tahun terbit harus berupa angka bulat' })
  @Min(1900, { message: 'Tahun terbit minimal 1900' })
  @Max(2100, { message: 'Tahun terbit maksimal 2100' })
  year;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'ISBN harus berupa teks' })
  @MaxLength(30, { message: 'ISBN maksimal 30 karakter' })
  isbn;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok tidak boleh kurang dari 0' })
  stock;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Deskripsi harus berupa teks' })
  description;
}
