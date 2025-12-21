import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBlockDto {
    @ApiPropertyOptional({ example: 'heading1' })
    @IsString()
    @IsOptional()
    type?: string;

    @ApiPropertyOptional({ example: { text: 'Updated content' } })
    @IsObject()
    @IsOptional()
    content?: Record<string, any>;
}
