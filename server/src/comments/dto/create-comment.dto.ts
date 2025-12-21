import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCommentDto {
    @ApiProperty({ example: 'This is a comment' })
    @IsString()
    @MaxLength(5000)
    content: string;

    @ApiPropertyOptional({ description: 'Block ID to attach comment to' })
    @IsString()
    @IsOptional()
    blockId?: string;

    @ApiPropertyOptional({ description: 'Parent comment ID for replies' })
    @IsString()
    @IsOptional()
    parentId?: string;
}
