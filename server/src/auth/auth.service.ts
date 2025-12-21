import { Injectable, UnauthorizedException, ConflictException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS_CLIENT } from '../common/redis/redis.module';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

export interface TokenPayload {
    sub: string;
    email: string;
}

export interface Tokens {
    accessToken: string;
    refreshToken: string;
}

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private configService: ConfigService,
        @Inject(REDIS_CLIENT) private redis: Redis,
    ) { }

    async register(dto: RegisterDto): Promise<Tokens> {
        // Check if user exists
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (existingUser) {
            throw new ConflictException('Email already registered');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(dto.password, 12);

        // Create user
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                name: dto.name,
                passwordHash,
            },
        });

        // Create default workspace for user
        await this.prisma.workspace.create({
            data: {
                name: `${dto.name}'s Workspace`,
                members: {
                    create: {
                        userId: user.id,
                        role: 'OWNER',
                    },
                },
            },
        });

        // Generate tokens
        return this.generateTokens(user.id, user.email);
    }

    async login(dto: LoginDto): Promise<Tokens> {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return this.generateTokens(user.id, user.email);
    }

    async logout(userId: string, refreshToken: string): Promise<void> {
        await this.prisma.session.deleteMany({
            where: {
                userId,
                refreshToken,
            },
        });

        // Remove from Redis presence
        await this.redis.del(`user:${userId}:online`);
    }

    async refreshTokens(userId: string, refreshToken: string): Promise<Tokens> {
        const session = await this.prisma.session.findFirst({
            where: {
                userId,
                refreshToken,
                expiresAt: { gt: new Date() },
            },
        });

        if (!session) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        // Delete old session
        await this.prisma.session.delete({
            where: { id: session.id },
        });

        return this.generateTokens(user.id, user.email);
    }

    async validateUser(userId: string): Promise<any> {
        return this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                avatarUrl: true,
                createdAt: true,
            },
        });
    }

    private async generateTokens(userId: string, email: string): Promise<Tokens> {
        const payload: TokenPayload = { sub: userId, email };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
                expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '7d',
            }),
        ]);

        // Store refresh token in database
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await this.prisma.session.create({
            data: {
                userId,
                refreshToken,
                expiresAt,
            },
        });

        return { accessToken, refreshToken };
    }
}
