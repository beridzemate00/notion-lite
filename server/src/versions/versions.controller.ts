import {
    Controller,
    Get,
    Post,
    Param,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { VersionsService } from './versions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Versions')
@Controller('pages/:pageId/versions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class VersionsController {
    constructor(private versionsService: VersionsService) { }

    @Get()
    @ApiOperation({ summary: 'List version history' })
    async findByPage(
        @Param('pageId') pageId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.versionsService.findByPage(pageId, userId);
    }

    @Get(':versionId')
    @ApiOperation({ summary: 'Get specific version snapshot' })
    async findById(
        @Param('pageId') pageId: string,
        @Param('versionId') versionId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.versionsService.findById(pageId, versionId, userId);
    }

    @Post()
    @ApiOperation({ summary: 'Create manual snapshot' })
    async createSnapshot(
        @Param('pageId') pageId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.versionsService.createSnapshot(pageId, userId);
    }

    @Post(':versionId/restore')
    @ApiOperation({ summary: 'Restore to version' })
    async restore(
        @Param('pageId') pageId: string,
        @Param('versionId') versionId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.versionsService.restore(pageId, versionId, userId);
    }
}
