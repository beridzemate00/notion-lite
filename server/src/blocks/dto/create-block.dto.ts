import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBlockDto {
    @ApiProperty({
        example: 'paragraph',
        description: 'Block type: paragraph, heading1, heading2, heading3, bulletList, numberedList, todoList, quote, callout, divider, code, image, video, file, table, toggle, embed'
    })
    @IsString()
    type: string;

    @ApiProperty({
        example: { text: 'Hello world' },
        description: 'Block content as JSON'
    })
    @IsObject()
    content: Record<string, any>;

    @ApiPropertyOptional({ description: 'Parent block ID for nested blocks' })
    @IsString()
    @IsOptional()
    parentId?: string;

    @ApiPropertyOptional({ description: 'Block ID to insert after' })
    @IsString()
    @IsOptional()
    afterBlockId?: string;
}
