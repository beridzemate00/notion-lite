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
import { BlocksService } from './blocks.service';
import { CreateBlockDto } from './dto/create-block.dto';
import { UpdateBlockDto } from './dto/update-block.dto';
import { MoveBlockDto } from './dto/move-block.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Blocks')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BlocksController {
    constructor(private blocksService: BlocksService) { }

    @Get('pages/:pageId/blocks')
    @ApiOperation({ summary: 'Get all blocks for a page' })
    async findByPage(
        @Param('pageId') pageId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.blocksService.findByPage(pageId, userId);
    }

    @Post('pages/:pageId/blocks')
    @ApiOperation({ summary: 'Create new block' })
    async create(
        @Param('pageId') pageId: string,
        @Body() dto: CreateBlockDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.blocksService.create(pageId, dto, userId);
    }

    @Patch('blocks/:id')
    @ApiOperation({ summary: 'Update block content' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateBlockDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.blocksService.update(id, dto, userId);
    }

    @Delete('blocks/:id')
    @ApiOperation({ summary: 'Delete block' })
    async delete(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.blocksService.delete(id, userId);
    }

    @Patch('blocks/:id/move')
    @ApiOperation({ summary: 'Move/reorder block' })
    async move(
        @Param('id') id: string,
        @Body() dto: MoveBlockDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.blocksService.move(id, dto, userId);
    }

    @Post('blocks/:id/children')
    @ApiOperation({ summary: 'Add child block' })
    async addChild(
        @Param('id') id: string,
        @Body() dto: CreateBlockDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.blocksService.addChild(id, dto, userId);
    }
}
