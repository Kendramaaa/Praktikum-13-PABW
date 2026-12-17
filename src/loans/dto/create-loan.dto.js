import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Min } from 'class-validator';

export class CreateLoanDto {
  @Type(() => Number)
  @IsInt({ message: 'Buku wajib dipilih' })
  @Min(1, { message: 'Buku wajib dipilih' })
  book_id;

  // Format YYYY-MM-DD. Jika kosong, otomatis 7 hari dari hari ini
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Format batas pengembalian harus YYYY-MM-DD' })
  due_date;
}
