import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWorkspaceDto {
    @ApiProperty({ example: 'My Workspace' })
    @IsString()
    @MaxLength(100)
    name: string;

    @ApiPropertyOptional({ example: '🏠' })
    @IsString()
    @IsOptional()
    icon?: string;
}
