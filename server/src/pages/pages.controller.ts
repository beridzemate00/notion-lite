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
import { PagesService } from './pages.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { MovePageDto } from './dto/move-page.dto';
import { UpdateShareDto } from './dto/update-share.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Pages')
@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PagesController {
    constructor(private pagesService: PagesService) { }

    @Get('workspaces/:workspaceId/pages')
    @ApiOperation({ summary: 'List pages in workspace (tree structure)' })
    async findByWorkspace(
        @Param('workspaceId') workspaceId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.findByWorkspace(workspaceId, userId);
    }

    @Post('workspaces/:workspaceId/pages')
    @ApiOperation({ summary: 'Create new page' })
    async create(
        @Param('workspaceId') workspaceId: string,
        @Body() dto: CreatePageDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.create(workspaceId, dto, userId);
    }

    @Get('pages/:id')
    @ApiOperation({ summary: 'Get page with blocks' })
    async findById(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.findById(id, userId);
    }

    @Patch('pages/:id')
    @ApiOperation({ summary: 'Update page' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdatePageDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.update(id, dto, userId);
    }

    @Delete('pages/:id')
    @ApiOperation({ summary: 'Delete page (soft delete)' })
    async delete(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.delete(id, userId);
    }

    @Post('pages/:id/duplicate')
    @ApiOperation({ summary: 'Duplicate page' })
    async duplicate(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.duplicate(id, userId);
    }

    @Patch('pages/:id/move')
    @ApiOperation({ summary: 'Move page' })
    async move(
        @Param('id') id: string,
        @Body() dto: MovePageDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.move(id, dto.parentId ?? null, dto.afterPageId ?? null, userId);
    }

    @Get('pages/:id/share')
    @ApiOperation({ summary: 'Get page sharing settings' })
    async getShareSettings(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.getShareSettings(id, userId);
    }

    @Patch('pages/:id/share')
    @ApiOperation({ summary: 'Update sharing settings' })
    async updateShareSettings(
        @Param('id') id: string,
        @Body() dto: UpdateShareDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.pagesService.updateShareSettings(id, dto.isPublic, userId);
    }
}
