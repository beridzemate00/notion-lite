import { IsString, IsOptional, MaxLength, IsUrl } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePageDto {
    @ApiPropertyOptional({ example: 'Updated Page Title' })
    @IsString()
    @IsOptional()
    @MaxLength(255)
    title?: string;

    @ApiPropertyOptional({ example: '🚀' })
    @IsString()
    @IsOptional()
    icon?: string;

    @ApiPropertyOptional({ example: 'https://example.com/new-cover.jpg' })
    @IsUrl()
    @IsOptional()
    coverUrl?: string;

    @ApiPropertyOptional({ description: 'New parent page ID' })
    @IsString()
    @IsOptional()
    parentId?: string;
}
