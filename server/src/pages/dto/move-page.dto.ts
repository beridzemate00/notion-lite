import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class MovePageDto {
    @ApiPropertyOptional({ description: 'New parent page ID (null for root)' })
    @IsString()
    @IsOptional()
    parentId?: string | null;

    @ApiPropertyOptional({ description: 'Page ID to position after' })
    @IsString()
    @IsOptional()
    afterPageId?: string | null;
}
