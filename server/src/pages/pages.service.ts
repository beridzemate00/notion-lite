import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { VersionsService } from '../versions/versions.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PagesService {
    constructor(
        private prisma: PrismaService,
        private versionsService: VersionsService,
    ) { }

    async findByWorkspace(workspaceId: string, userId: string) {
        await this.checkWorkspaceAccess(workspaceId, userId);

        const pages = await this.prisma.page.findMany({
            where: {
                workspaceId,
                deletedAt: null,
            },
            include: {
                createdBy: {
                    select: { id: true, name: true, avatarUrl: true },
                },
                _count: { select: { children: true, blocks: true, comments: true } },
            },
            orderBy: [{ parentId: 'asc' }, { position: 'asc' }],
        });

        return this.buildPageTree(pages);
    }

    async findById(id: string, userId: string) {
        const page = await this.prisma.page.findFirst({
            where: {
                id,
                deletedAt: null,
                OR: [
                    { workspace: { members: { some: { userId } } } },
                    { isPublic: true },
                    { shares: { some: { userId } } },
                ],
            },
            include: {
                blocks: {
                    orderBy: [{ parentId: 'asc' }, { position: 'asc' }],
                },
                createdBy: {
                    select: { id: true, name: true, avatarUrl: true },
                },
                children: {
                    where: { deletedAt: null },
                    select: { id: true, title: true, icon: true },
                },
            },
        });

        if (!page) {
            throw new NotFoundException('Page not found');
        }

        return page;
    }

    async create(workspaceId: string, dto: CreatePageDto, userId: string) {
        await this.checkWorkspaceAccess(workspaceId, userId, ['OWNER', 'ADMIN', 'MEMBER']);

        // Get max position for ordering
        const maxPosition = await this.prisma.page.aggregate({
            where: { workspaceId, parentId: dto.parentId || null },
            _max: { position: true },
        });

        const page = await this.prisma.page.create({
            data: {
                workspaceId,
                parentId: dto.parentId,
                title: dto.title || 'Untitled',
                icon: dto.icon,
                coverUrl: dto.coverUrl,
                position: (maxPosition._max.position || 0) + 1,
                createdById: userId,
            },
            include: {
                createdBy: {
                    select: { id: true, name: true, avatarUrl: true },
                },
            },
        });

        // Create initial version
        await this.versionsService.createVersion(page.id, page.title, { blocks: [] });

        return page;
    }

    async update(id: string, dto: UpdatePageDto, userId: string) {
        const page = await this.getPageWithAccess(id, userId, ['OWNER', 'ADMIN', 'MEMBER']);

        const updatedPage = await this.prisma.page.update({
            where: { id },
            data: {
                title: dto.title,
                icon: dto.icon,
                coverUrl: dto.coverUrl,
                parentId: dto.parentId,
            },
        });

        return updatedPage;
    }

    async delete(id: string, userId: string) {
        await this.getPageWithAccess(id, userId, ['OWNER', 'ADMIN', 'MEMBER']);

        // Soft delete
        await this.prisma.page.update({
            where: { id },
            data: { deletedAt: new Date() },
        });

        return { message: 'Page moved to trash' };
    }

    async duplicate(id: string, userId: string) {
        const page = await this.getPageWithAccess(id, userId);

        const newPage = await this.prisma.page.create({
            data: {
                workspaceId: page.workspaceId,
                parentId: page.parentId,
                title: `${page.title} (Copy)`,
                icon: page.icon,
                coverUrl: page.coverUrl,
                position: page.position + 1,
                createdById: userId,
            },
        });

        // Duplicate blocks
        const blocks = await this.prisma.block.findMany({
            where: { pageId: id },
        });

        if (blocks.length > 0) {
            await this.prisma.block.createMany({
                data: blocks.map((block) => ({
                    pageId: newPage.id,
                    type: block.type,
                    content: block.content as any,
                    position: block.position,
                    createdBy: userId,
                })),
            });
        }

        return newPage;
    }

    async move(id: string, newParentId: string | null, afterPageId: string | null, userId: string) {
        await this.getPageWithAccess(id, userId, ['OWNER', 'ADMIN', 'MEMBER']);

        let newPosition = 0;

        if (afterPageId) {
            const afterPage = await this.prisma.page.findUnique({
                where: { id: afterPageId },
            });
            if (afterPage) {
                newPosition = afterPage.position + 1;
            }
        }

        return this.prisma.page.update({
            where: { id },
            data: {
                parentId: newParentId,
                position: newPosition,
            },
        });
    }

    async getShareSettings(id: string, userId: string) {
        const page = await this.getPageWithAccess(id, userId);

        const shares = await this.prisma.pageShare.findMany({
            where: { pageId: id },
        });

        return {
            isPublic: page.isPublic,
            publicToken: page.publicToken,
            shares,
        };
    }

    async updateShareSettings(
        id: string,
        isPublic: boolean,
        userId: string,
    ) {
        await this.getPageWithAccess(id, userId, ['OWNER', 'ADMIN']);

        let publicToken = null;
        if (isPublic) {
            publicToken = uuidv4();
        }

        return this.prisma.page.update({
            where: { id },
            data: { isPublic, publicToken },
        });
    }

    private buildPageTree(pages: any[]) {
        const pageMap = new Map();
        const roots: any[] = [];

        pages.forEach((page) => {
            pageMap.set(page.id, { ...page, children: [] });
        });

        pages.forEach((page) => {
            if (page.parentId && pageMap.has(page.parentId)) {
                pageMap.get(page.parentId).children.push(pageMap.get(page.id));
            } else {
                roots.push(pageMap.get(page.id));
            }
        });

        return roots;
    }

    private async checkWorkspaceAccess(
        workspaceId: string,
        userId: string,
        requiredRoles?: string[],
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

    private async getPageWithAccess(id: string, userId: string, requiredRoles?: string[]) {
        const page = await this.prisma.page.findFirst({
            where: {
                id,
                deletedAt: null,
                workspace: { members: { some: { userId } } },
            },
            include: {
                workspace: {
                    include: {
                        members: {
                            where: { userId },
                        },
                    },
                },
            },
        });

        if (!page) {
            throw new NotFoundException('Page not found');
        }

        const member = page.workspace.members[0];
        if (requiredRoles && !requiredRoles.includes(member.role)) {
            throw new ForbiddenException('Insufficient permissions');
        }

        return page;
    }
}
