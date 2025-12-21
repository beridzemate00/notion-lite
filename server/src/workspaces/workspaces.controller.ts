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
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Workspaces')
@Controller('workspaces')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WorkspacesController {
    constructor(private workspacesService: WorkspacesService) { }

    @Get()
    @ApiOperation({ summary: 'List user workspaces' })
    async findAll(@CurrentUser('id') userId: string) {
        return this.workspacesService.findAll(userId);
    }

    @Post()
    @ApiOperation({ summary: 'Create new workspace' })
    async create(
        @Body() dto: CreateWorkspaceDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.workspacesService.create(dto, userId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get workspace by ID' })
    async findById(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.workspacesService.findById(id, userId);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update workspace' })
    async update(
        @Param('id') id: string,
        @Body() dto: UpdateWorkspaceDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.workspacesService.update(id, dto, userId);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete workspace' })
    async delete(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.workspacesService.delete(id, userId);
    }

    @Get(':id/members')
    @ApiOperation({ summary: 'List workspace members' })
    async getMembers(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.workspacesService.getMembers(id, userId);
    }

    @Post(':id/members')
    @ApiOperation({ summary: 'Invite member to workspace' })
    async inviteMember(
        @Param('id') id: string,
        @Body() dto: InviteMemberDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.workspacesService.inviteMember(id, dto, userId);
    }

    @Patch(':id/members/:memberId')
    @ApiOperation({ summary: 'Update member role' })
    async updateMemberRole(
        @Param('id') id: string,
        @Param('memberId') memberId: string,
        @Body() dto: UpdateMemberRoleDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.workspacesService.updateMemberRole(id, memberId, dto, userId);
    }

    @Delete(':id/members/:memberId')
    @ApiOperation({ summary: 'Remove member from workspace' })
    async removeMember(
        @Param('id') id: string,
        @Param('memberId') memberId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.workspacesService.removeMember(id, memberId, userId);
    }
}
