import { IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateShareDto {
    @ApiProperty({ example: true })
    @IsBoolean()
    isPublic: boolean;
}
