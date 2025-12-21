import { Controller, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
    constructor(private usersService: UsersService) { }

    @Get('search')
    @ApiOperation({ summary: 'Search users by name or email' })
    async search(@Query('q') query: string) {
        return this.usersService.search(query || '');
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get user by ID' })
    async findById(@Param('id') id: string) {
        return this.usersService.findById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update user profile' })
    async update(
        @Param('id') id: string,
        @CurrentUser('id') currentUserId: string,
        @Body() dto: UpdateUserDto,
    ) {
        // Only allow users to update their own profile
        if (id !== currentUserId) {
            throw new Error('You can only update your own profile');
        }
        return this.usersService.update(id, dto);
    }
}
