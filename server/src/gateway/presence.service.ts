import { Injectable, Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../common/redis/redis.module';

interface UserPresence {
    id: string;
    name: string;
    avatarUrl?: string;
    cursor?: {
        blockId: string;
        position: number;
    };
    lastSeen: number;
}

@Injectable()
export class PresenceService {
    private readonly PRESENCE_TTL = 60; // seconds

    constructor(@Inject(REDIS_CLIENT) private redis: Redis) { }

    async joinPage(pageId: string, user: { id: string; name: string; avatarUrl?: string }) {
        const key = `page:${pageId}:presence`;
        const presence: UserPresence = {
            id: user.id,
            name: user.name,
            avatarUrl: user.avatarUrl,
            lastSeen: Date.now(),
        };

        await this.redis.hset(key, user.id, JSON.stringify(presence));
        await this.redis.expire(key, this.PRESENCE_TTL);
    }

    async leavePage(pageId: string, userId: string) {
        const key = `page:${pageId}:presence`;
        await this.redis.hdel(key, userId);
    }

    async updateCursor(
        pageId: string,
        userId: string,
        cursor: { blockId: string; position: number },
    ) {
        const key = `page:${pageId}:presence`;
        const existing = await this.redis.hget(key, userId);

        if (existing) {
            const presence: UserPresence = JSON.parse(existing);
            presence.cursor = cursor;
            presence.lastSeen = Date.now();
            await this.redis.hset(key, userId, JSON.stringify(presence));
        }
    }

    async getPagePresence(pageId: string): Promise<UserPresence[]> {
        const key = `page:${pageId}:presence`;
        const data = await this.redis.hgetall(key);

        const users: UserPresence[] = [];
        const now = Date.now();

        for (const [visitorUserId, json] of Object.entries(data)) {
            const presence: UserPresence = JSON.parse(json);
            // Filter out stale presence (older than 2 minutes)
            if (now - presence.lastSeen < 120000) {
                users.push(presence);
            } else {
                // Clean up stale entry
                await this.redis.hdel(key, visitorUserId);
            }
        }

        return users;
    }

    async setUserOnline(userId: string) {
        await this.redis.set(`user:${userId}:online`, '1', 'EX', this.PRESENCE_TTL);
    }

    async setUserOffline(userId: string) {
        await this.redis.del(`user:${userId}:online`);
    }

    async isUserOnline(userId: string): Promise<boolean> {
        const result = await this.redis.get(`user:${userId}:online`);
        return result === '1';
    }

    async heartbeat(pageId: string, userId: string) {
        const key = `page:${pageId}:presence`;
        const existing = await this.redis.hget(key, userId);

        if (existing) {
            const presence: UserPresence = JSON.parse(existing);
            presence.lastSeen = Date.now();
            await this.redis.hset(key, userId, JSON.stringify(presence));
            await this.redis.expire(key, this.PRESENCE_TTL);
        }
    }
}
