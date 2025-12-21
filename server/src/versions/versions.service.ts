import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VersionsService {
    constructor(private prisma: PrismaService) { }

    async findByPage(pageId: string, userId: string) {
        await this.checkPageAccess(pageId, userId);

        return this.prisma.pageVersion.findMany({
            where: { pageId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
    }

    async findById(pageId: string, versionId: string, userId: string) {
        await this.checkPageAccess(pageId, userId);

        const version = await this.prisma.pageVersion.findFirst({
            where: { id: versionId, pageId },
        });

        if (!version) {
            throw new NotFoundException('Version not found');
        }

        return version;
    }

    async createVersion(pageId: string, title: string, snapshot: any) {
        return this.prisma.pageVersion.create({
            data: {
                pageId,
                title,
                snapshot,
            },
        });
    }

    async createSnapshot(pageId: string, userId: string) {
        const page = await this.checkPageAccess(pageId, userId, true);

        const blocks = await this.prisma.block.findMany({
            where: { pageId },
            orderBy: [{ parentId: 'asc' }, { position: 'asc' }],
        });

        return this.prisma.pageVersion.create({
            data: {
                pageId,
                title: page.title,
                snapshot: { blocks },
            },
        });
    }

    async restore(pageId: string, versionId: string, userId: string) {
        await this.checkPageAccess(pageId, userId, true);

        const version = await this.prisma.pageVersion.findFirst({
            where: { id: versionId, pageId },
        });

        if (!version) {
            throw new NotFoundException('Version not found');
        }

        // Create a snapshot of current state before restoring
        await this.createSnapshot(pageId, userId);

        // Delete current blocks
        await this.prisma.block.deleteMany({ where: { pageId } });

        // Restore blocks from snapshot
        const snapshot = version.snapshot as { blocks: any[] };

        if (snapshot.blocks && snapshot.blocks.length > 0) {
            await this.prisma.block.createMany({
                data: snapshot.blocks.map((block: any) => ({
                    pageId,
                    type: block.type,
                    content: block.content,
                    position: block.position,
                    parentId: block.parentId,
                    createdBy: userId,
                })),
            });
        }

        // Update page title
        await this.prisma.page.update({
            where: { id: pageId },
            data: { title: version.title },
        });

        return { message: 'Page restored successfully' };
    }

    private async checkPageAccess(pageId: string, userId: string, requireEdit = false) {
        const page = await this.prisma.page.findFirst({
            where: {
                id: pageId,
                deletedAt: null,
                workspace: { members: { some: { userId } } },
            },
            include: {
                workspace: {
                    include: {
                        members: { where: { userId } },
                    },
                },
            },
        });

        if (!page) {
            throw new NotFoundException('Page not found');
        }

        if (requireEdit) {
            const member = page.workspace.members[0];
            if (member.role === 'VIEWER') {
                throw new ForbiddenException('View-only access');
            }
        }

        return page;
    }
}
