// src/users/dto/update-user.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsBoolean, IsString } from 'class-validator';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  role?: string;
}
