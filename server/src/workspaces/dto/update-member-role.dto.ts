import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class UpdateMemberRoleDto {
    @ApiProperty({ enum: ['ADMIN', 'MEMBER', 'VIEWER'] })
    @IsEnum(Role)
    role: Role;
}
