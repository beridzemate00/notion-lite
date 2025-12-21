import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
    constructor(private prisma: PrismaService) { }

    async findByPage(pageId: string, userId: string) {
        await this.checkPageAccess(pageId, userId);

        return this.prisma.comment.findMany({
            where: { pageId },
            include: {
                author: {
                    select: { id: true, name: true, avatarUrl: true },
                },
                replies: {
                    include: {
                        author: {
                            select: { id: true, name: true, avatarUrl: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findByBlock(blockId: string, userId: string) {
        const block = await this.prisma.block.findUnique({
            where: { id: blockId },
        });

        if (!block) {
            throw new NotFoundException('Block not found');
        }

        await this.checkPageAccess(block.pageId, userId);

        return this.prisma.comment.findMany({
            where: { blockId },
            include: {
                author: {
                    select: { id: true, name: true, avatarUrl: true },
                },
                replies: {
                    include: {
                        author: {
                            select: { id: true, name: true, avatarUrl: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    }

    async create(pageId: string, dto: CreateCommentDto, userId: string) {
        await this.checkPageAccess(pageId, userId);

        return this.prisma.comment.create({
            data: {
                pageId,
                blockId: dto.blockId,
                parentId: dto.parentId,
                content: dto.content,
                authorId: userId,
            },
            include: {
                author: {
                    select: { id: true, name: true, avatarUrl: true },
                },
            },
        });
    }

    async update(id: string, dto: UpdateCommentDto, userId: string) {
        const comment = await this.prisma.comment.findUnique({
            where: { id },
        });

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        if (comment.authorId !== userId) {
            throw new ForbiddenException('You can only edit your own comments');
        }

        return this.prisma.comment.update({
            where: { id },
            data: { content: dto.content },
            include: {
                author: {
                    select: { id: true, name: true, avatarUrl: true },
                },
            },
        });
    }

    async delete(id: string, userId: string) {
        const comment = await this.prisma.comment.findUnique({
            where: { id },
        });

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        // Check if user owns comment or has admin access to page
        const page = await this.prisma.page.findFirst({
            where: {
                id: comment.pageId,
                workspace: {
                    members: {
                        some: {
                            userId,
                            role: { in: ['OWNER', 'ADMIN'] },
                        },
                    },
                },
            },
        });

        if (comment.authorId !== userId && !page) {
            throw new ForbiddenException('Cannot delete this comment');
        }

        await this.prisma.comment.delete({ where: { id } });
        return { message: 'Comment deleted successfully' };
    }

    async resolve(id: string, userId: string) {
        const comment = await this.prisma.comment.findUnique({
            where: { id },
        });

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        await this.checkPageAccess(comment.pageId, userId);

        return this.prisma.comment.update({
            where: { id },
            data: {
                resolved: !comment.resolved,
                resolvedAt: comment.resolved ? null : new Date(),
            },
        });
    }

    private async checkPageAccess(pageId: string, userId: string) {
        const page = await this.prisma.page.findFirst({
            where: {
                id: pageId,
                deletedAt: null,
                OR: [
                    { workspace: { members: { some: { userId } } } },
                    { isPublic: true },
                    { shares: { some: { userId } } },
                ],
            },
        });

        if (!page) {
            throw new NotFoundException('Page not found');
        }

        return page;
    }
}
