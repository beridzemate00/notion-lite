import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlockDto } from './dto/create-block.dto';
import { UpdateBlockDto } from './dto/update-block.dto';
import { MoveBlockDto } from './dto/move-block.dto';

@Injectable()
export class BlocksService {
    constructor(private prisma: PrismaService) { }

    async findByPage(pageId: string, userId: string) {
        await this.checkPageAccess(pageId, userId);

        return this.prisma.block.findMany({
            where: { pageId },
            orderBy: [{ parentId: 'asc' }, { position: 'asc' }],
        });
    }

    async create(pageId: string, dto: CreateBlockDto, userId: string) {
        await this.checkPageAccess(pageId, userId, true);

        // Get max position
        const maxPosition = await this.prisma.block.aggregate({
            where: { pageId, parentId: dto.parentId || null },
            _max: { position: true },
        });

        let position = (maxPosition._max.position || 0) + 1;

        // If afterBlockId is specified, insert after that block
        if (dto.afterBlockId) {
            const afterBlock = await this.prisma.block.findUnique({
                where: { id: dto.afterBlockId },
            });
            if (afterBlock) {
                position = afterBlock.position + 1;
                // Shift other blocks down
                await this.prisma.block.updateMany({
                    where: {
                        pageId,
                        parentId: dto.parentId || null,
                        position: { gte: position },
                    },
                    data: { position: { increment: 1 } },
                });
            }
        }

        return this.prisma.block.create({
            data: {
                pageId,
                parentId: dto.parentId,
                type: dto.type,
                content: dto.content,
                position,
                createdBy: userId,
            },
        });
    }

    async update(id: string, dto: UpdateBlockDto, userId: string) {
        const block = await this.prisma.block.findUnique({
            where: { id },
            include: { page: true },
        });

        if (!block) {
            throw new NotFoundException('Block not found');
        }

        await this.checkPageAccess(block.pageId, userId, true);

        return this.prisma.block.update({
            where: { id },
            data: {
                content: dto.content,
                type: dto.type,
            },
        });
    }

    async delete(id: string, userId: string) {
        const block = await this.prisma.block.findUnique({
            where: { id },
        });

        if (!block) {
            throw new NotFoundException('Block not found');
        }

        await this.checkPageAccess(block.pageId, userId, true);

        await this.prisma.block.delete({ where: { id } });
        return { message: 'Block deleted successfully' };
    }

    async move(id: string, dto: MoveBlockDto, userId: string) {
        const block = await this.prisma.block.findUnique({
            where: { id },
        });

        if (!block) {
            throw new NotFoundException('Block not found');
        }

        await this.checkPageAccess(block.pageId, userId, true);

        let newPosition = 0;

        if (dto.afterBlockId) {
            const afterBlock = await this.prisma.block.findUnique({
                where: { id: dto.afterBlockId },
            });
            if (afterBlock) {
                newPosition = afterBlock.position + 1;
            }
        }

        return this.prisma.block.update({
            where: { id },
            data: {
                parentId: dto.parentId,
                position: newPosition,
            },
        });
    }

    async addChild(parentId: string, dto: CreateBlockDto, userId: string) {
        const parentBlock = await this.prisma.block.findUnique({
            where: { id: parentId },
        });

        if (!parentBlock) {
            throw new NotFoundException('Parent block not found');
        }

        await this.checkPageAccess(parentBlock.pageId, userId, true);

        const maxPosition = await this.prisma.block.aggregate({
            where: { parentId },
            _max: { position: true },
        });

        return this.prisma.block.create({
            data: {
                pageId: parentBlock.pageId,
                parentId,
                type: dto.type,
                content: dto.content,
                position: (maxPosition._max.position || 0) + 1,
                createdBy: userId,
            },
        });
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
