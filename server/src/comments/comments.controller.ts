import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Comments')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CommentsController {
    constructor(private commentsService: CommentsService) { }

    @Get('pages/:pageId/comments')
    @ApiOperation({ summary: 'Get all comments on page' })
    async findByPage(
        @Param('pageId') pageId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.commentsService.findByPage(pageId, userId);
    }

    @Post('pages/:pageId/comments')
    @ApiOperation({ summary: 'Create comment on page' })
    async create(
        @Param('pageId') pageId: string,
        @Body() dto: CreateCommentDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.commentsService.create(pageId, dto, userId);
    }

    @Get('blocks/:blockId/comments')
    @ApiOperation({ summary: 'Get comments on specific block' })
    async findByBlock(
        @Param('blockId') blockId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.commentsService.findByBlock(blockId, userId);
    }

    @Patch('comments/:id')
    @ApiOperation({ summary: 'Edit comment' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateCommentDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.commentsService.update(id, dto, userId);
    }

    @Delete('comments/:id')
    @ApiOperation({ summary: 'Delete comment' })
    async delete(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.commentsService.delete(id, userId);
    }

    @Post('comments/:id/resolve')
    @ApiOperation({ summary: 'Toggle resolve comment thread' })
    async resolve(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.commentsService.resolve(id, userId);
    }
}
