import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';
import { Role } from '@prisma/client';

@Injectable()
export class WorkspacesService {
    constructor(private prisma: PrismaService) { }

    async findAll(userId: string) {
        return this.prisma.workspace.findMany({
            where: {
                members: {
                    some: { userId },
                },
            },
            include: {
                members: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true, avatarUrl: true },
                        },
                    },
                },
                _count: { select: { pages: true } },
            },
        });
    }

    async findById(id: string, userId: string) {
        const workspace = await this.prisma.workspace.findFirst({
            where: {
                id,
                members: { some: { userId } },
            },
            include: {
                members: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true, avatarUrl: true },
                        },
                    },
                },
            },
        });

        if (!workspace) {
            throw new NotFoundException('Workspace not found');
        }

        return workspace;
    }

    async create(dto: CreateWorkspaceDto, userId: string) {
        return this.prisma.workspace.create({
            data: {
                name: dto.name,
                icon: dto.icon,
                members: {
                    create: {
                        userId,
                        role: 'OWNER',
                    },
                },
            },
            include: {
                members: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true, avatarUrl: true },
                        },
                    },
                },
            },
        });
    }

    async update(id: string, dto: UpdateWorkspaceDto, userId: string) {
        await this.checkPermission(id, userId, ['OWNER', 'ADMIN']);

        return this.prisma.workspace.update({
            where: { id },
            data: dto,
        });
    }

    async delete(id: string, userId: string) {
        await this.checkPermission(id, userId, ['OWNER']);

        await this.prisma.workspace.delete({ where: { id } });
        return { message: 'Workspace deleted successfully' };
    }

    async getMembers(workspaceId: string, userId: string) {
        await this.checkPermission(workspaceId, userId);

        return this.prisma.workspaceMember.findMany({
            where: { workspaceId },
            include: {
                user: {
                    select: { id: true, name: true, email: true, avatarUrl: true },
                },
            },
        });
    }

    async inviteMember(workspaceId: string, dto: InviteMemberDto, userId: string) {
        await this.checkPermission(workspaceId, userId, ['OWNER', 'ADMIN']);

        // Find user by email
        const invitedUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (!invitedUser) {
            throw new NotFoundException('User not found with this email');
        }

        // Check if already a member
        const existingMember = await this.prisma.workspaceMember.findUnique({
            where: {
                workspaceId_userId: {
                    workspaceId,
                    userId: invitedUser.id,
                },
            },
        });

        if (existingMember) {
            throw new ForbiddenException('User is already a member');
        }

        return this.prisma.workspaceMember.create({
            data: {
                workspaceId,
                userId: invitedUser.id,
                role: dto.role || 'MEMBER',
            },
            include: {
                user: {
                    select: { id: true, name: true, email: true, avatarUrl: true },
                },
            },
        });
    }

    async updateMemberRole(
        workspaceId: string,
        memberId: string,
        dto: UpdateMemberRoleDto,
        userId: string,
    ) {
        await this.checkPermission(workspaceId, userId, ['OWNER', 'ADMIN']);

        const member = await this.prisma.workspaceMember.findFirst({
            where: { workspaceId, userId: memberId },
        });

        if (!member) {
            throw new NotFoundException('Member not found');
        }

        // Can't change owner's role
        if (member.role === 'OWNER') {
            throw new ForbiddenException("Cannot change owner's role");
        }

        return this.prisma.workspaceMember.update({
            where: { id: member.id },
            data: { role: dto.role },
        });
    }

    async removeMember(workspaceId: string, memberId: string, userId: string) {
        await this.checkPermission(workspaceId, userId, ['OWNER', 'ADMIN']);

        const member = await this.prisma.workspaceMember.findFirst({
            where: { workspaceId, userId: memberId },
        });

        if (!member) {
            throw new NotFoundException('Member not found');
        }

        if (member.role === 'OWNER') {
            throw new ForbiddenException('Cannot remove workspace owner');
        }

        await this.prisma.workspaceMember.delete({ where: { id: member.id } });
        return { message: 'Member removed successfully' };
    }

    private async checkPermission(
        workspaceId: string,
        userId: string,
        requiredRoles?: Role[],
    ) {
        const member = await this.prisma.workspaceMember.findUnique({
            where: {
                workspaceId_userId: { workspaceId, userId },
            },
        });

        if (!member) {
            throw new ForbiddenException('Access denied');
        }

        if (requiredRoles && !requiredRoles.includes(member.role)) {
            throw new ForbiddenException('Insufficient permissions');
        }

        return member;
    }
}
