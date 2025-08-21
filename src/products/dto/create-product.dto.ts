// src/products/dto/product.dto.ts
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Nice product' })
  @IsString()
  title: string;

  @ApiProperty({ example: 9.99, minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 'Product description' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'https://example.com/image.png' })
  @IsString()
  image: string;

  @ApiProperty({ example: 'electronics' })
  @IsString()
  category: string;
}
