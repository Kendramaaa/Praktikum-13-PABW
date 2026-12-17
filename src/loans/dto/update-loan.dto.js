import { IsIn } from 'class-validator';

export class UpdateLoanDto {
  @IsIn(['Dikembalikan'], { message: 'Status hanya dapat diubah menjadi Dikembalikan' })
  status;
}
