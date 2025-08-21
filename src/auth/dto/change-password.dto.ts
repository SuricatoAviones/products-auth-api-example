import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordDto {
  @ApiProperty({ example: 'currentpassword' })
  @IsString()
  current_password: string;

  @ApiProperty({ example: 'newstrongpassword', minLength: 6 })
  @IsString()
  @MinLength(6)
  new_password: string;
}
