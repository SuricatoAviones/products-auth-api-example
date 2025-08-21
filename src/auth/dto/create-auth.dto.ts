// src/auth/dto/create-auth.dto.ts (LOGIN)
import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAuthDto {
  @ApiProperty({ example: 'user123' })
  @IsString()
  username: string;

  @ApiProperty({ example: 'strongpassword', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;
}
