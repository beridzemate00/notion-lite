import { IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCommentDto {
    @ApiProperty({ example: 'Updated comment content' })
    @IsString()
    @MaxLength(5000)
    content: string;
}
