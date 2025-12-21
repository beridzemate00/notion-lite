import { IsString, IsOptional, MaxLength, IsUrl } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePageDto {
    @ApiPropertyOptional({ example: 'My New Page' })
    @IsString()
    @IsOptional()
    @MaxLength(255)
    title?: string;

    @ApiPropertyOptional({ example: '📄' })
    @IsString()
    @IsOptional()
    icon?: string;

    @ApiPropertyOptional({ example: 'https://example.com/cover.jpg' })
    @IsUrl()
    @IsOptional()
    coverUrl?: string;

    @ApiPropertyOptional({ description: 'Parent page ID for nesting' })
    @IsString()
    @IsOptional()
    parentId?: string;
}
