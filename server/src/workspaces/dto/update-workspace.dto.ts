import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateWorkspaceDto {
    @ApiPropertyOptional({ example: 'Updated Workspace Name' })
    @IsString()
    @IsOptional()
    @MaxLength(100)
    name?: string;

    @ApiPropertyOptional({ example: '🚀' })
    @IsString()
    @IsOptional()
    icon?: string;
}
