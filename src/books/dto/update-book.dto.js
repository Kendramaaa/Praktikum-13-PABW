import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

// Semua field opsional karena pengguna boleh mengubah sebagian data saja
export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title;

  @IsOptional()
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

  // Dikirim ReactJS saat mengubah buku (method spoofing)
  @IsOptional()
  @IsIn(['PATCH'], { message: '_method hanya boleh bernilai PATCH' })
  _method;

  // Bernilai '1' jika sampul lama ingin dihapus
  @IsOptional()
  @IsIn(['0', '1'], { message: 'remove_cover harus bernilai 0 atau 1' })
  remove_cover;
}
