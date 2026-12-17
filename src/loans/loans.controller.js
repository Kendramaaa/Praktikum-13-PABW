import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreateLoanDto } from './dto/create-loan.dto';
import { UpdateLoanDto } from './dto/update-loan.dto';
import { LoansService } from './loans.service';

// Semua endpoint peminjaman wajib login
@Controller('loans')
@UseGuards(JwtAuthGuard)
@Dependencies(LoansService)
export class LoansController {
  constructor(loansService) {
    this.loansService = loansService;
  }

  @Get()
  @Bind(Req())
  findAll(request) {
    return this.loansService.findAll(request.user.sub);
  }

  @Get(':id')
  @Bind(Param('id'), Req())
  findOne(id, request) {
    return this.loansService.findOne(id, request.user.sub);
  }

  @Post()
  @Bind(Body(validationPipe(CreateLoanDto)), Req())
  create(body, request) {
    return this.loansService.create(body, request.user.sub);
  }

  @Patch(':id')
  @Bind(Param('id'), Body(validationPipe(UpdateLoanDto)), Req())
  update(id, body, request) {
    return this.loansService.update(id, body, request.user.sub);
  }

  @Delete(':id')
  @Bind(Param('id'), Req())
  remove(id, request) {
    return this.loansService.remove(id, request.user.sub);
  }
}
