import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class MoveBlockDto {
    @ApiPropertyOptional({ description: 'New parent block ID (null for root)' })
    @IsString()
    @IsOptional()
    parentId?: string | null;

    @ApiPropertyOptional({ description: 'Block ID to position after' })
    @IsString()
    @IsOptional()
    afterBlockId?: string | null;
}
