import { IsEmail, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class InviteMemberDto {
    @ApiProperty({ example: 'user@example.com' })
    @IsEmail()
    email: string;

    @ApiPropertyOptional({ enum: ['ADMIN', 'MEMBER', 'VIEWER'], default: 'MEMBER' })
    @IsEnum(Role)
    @IsOptional()
    role?: Role;
}
