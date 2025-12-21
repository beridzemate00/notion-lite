import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PresenceService } from './presence.service';
import { PrismaService } from '../prisma/prisma.service';

interface AuthenticatedSocket extends Socket {
    user?: {
        id: string;
        email: string;
        name: string;
        avatarUrl?: string;
    };
    currentPageId?: string;
}

@WebSocketGateway({
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
    },
})
export class CollaborationGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private connectedUsers = new Map<string, Set<string>>(); // userId -> Set<socketId>

    constructor(
        private jwtService: JwtService,
        private presenceService: PresenceService,
        private prisma: PrismaService,
    ) { }

    async handleConnection(client: AuthenticatedSocket) {
        try {
            const token = client.handshake.auth?.token ||
                client.handshake.headers?.authorization?.replace('Bearer ', '');

            if (!token) {
                client.disconnect();
                return;
            }

            const payload = this.jwtService.verify(token);
            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
                select: { id: true, email: true, name: true, avatarUrl: true },
            });

            if (!user) {
                client.disconnect();
                return;
            }

            client.user = { ...user, avatarUrl: user.avatarUrl ?? undefined };

            // Track connected sockets per user
            if (!this.connectedUsers.has(user.id)) {
                this.connectedUsers.set(user.id, new Set());
            }
            this.connectedUsers.get(user.id)!.add(client.id);

            await this.presenceService.setUserOnline(user.id);

            console.log(`User ${user.name} connected (socket: ${client.id})`);
        } catch (error) {
            console.error('Socket authentication failed:', error);
            client.disconnect();
        }
    }

    async handleDisconnect(client: AuthenticatedSocket) {
        if (client.user) {
            // Remove from connected sockets
            const userSockets = this.connectedUsers.get(client.user.id);
            if (userSockets) {
                userSockets.delete(client.id);
                if (userSockets.size === 0) {
                    this.connectedUsers.delete(client.user.id);
                    await this.presenceService.setUserOffline(client.user.id);
                }
            }

            // Leave page if was on one
            if (client.currentPageId) {
                await this.presenceService.leavePage(client.currentPageId, client.user.id);
                client.leave(`page:${client.currentPageId}`);

                const presence = await this.presenceService.getPagePresence(client.currentPageId);
                this.server.to(`page:${client.currentPageId}`).emit('presence:update', {
                    pageId: client.currentPageId,
                    users: presence,
                });
            }

            console.log(`User ${client.user.name} disconnected`);
        }
    }

    @SubscribeMessage('join:page')
    async handleJoinPage(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { pageId: string },
    ) {
        if (!client.user) return;

        // Leave previous page
        if (client.currentPageId) {
            await this.presenceService.leavePage(client.currentPageId, client.user.id);
            client.leave(`page:${client.currentPageId}`);
        }

        client.currentPageId = data.pageId;
        client.join(`page:${data.pageId}`);

        await this.presenceService.joinPage(data.pageId, {
            id: client.user.id,
            name: client.user.name,
            avatarUrl: client.user.avatarUrl,
        });

        const presence = await this.presenceService.getPagePresence(data.pageId);
        this.server.to(`page:${data.pageId}`).emit('presence:update', {
            pageId: data.pageId,
            users: presence,
        });
    }

    @SubscribeMessage('leave:page')
    async handleLeavePage(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { pageId: string },
    ) {
        if (!client.user) return;

        await this.presenceService.leavePage(data.pageId, client.user.id);
        client.leave(`page:${data.pageId}`);
        client.currentPageId = undefined;

        const presence = await this.presenceService.getPagePresence(data.pageId);
        this.server.to(`page:${data.pageId}`).emit('presence:update', {
            pageId: data.pageId,
            users: presence,
        });
    }

    @SubscribeMessage('cursor:move')
    async handleCursorMove(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { pageId: string; blockId: string; position: number },
    ) {
        if (!client.user) return;

        await this.presenceService.updateCursor(data.pageId, client.user.id, {
            blockId: data.blockId,
            position: data.position,
        });

        client.to(`page:${data.pageId}`).emit('cursor:update', {
            userId: client.user.id,
            blockId: data.blockId,
            position: data.position,
        });
    }

    @SubscribeMessage('block:create')
    async handleBlockCreate(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { pageId: string; block: any; afterBlockId?: string },
    ) {
        if (!client.user) return;

        client.to(`page:${data.pageId}`).emit('block:created', {
            pageId: data.pageId,
            block: data.block,
            afterBlockId: data.afterBlockId,
            userId: client.user.id,
        });
    }

    @SubscribeMessage('block:update')
    async handleBlockUpdate(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { blockId: string; content: any; pageId: string },
    ) {
        if (!client.user) return;

        client.to(`page:${data.pageId}`).emit('block:updated', {
            blockId: data.blockId,
            content: data.content,
            userId: client.user.id,
        });
    }

    @SubscribeMessage('block:delete')
    async handleBlockDelete(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { blockId: string; pageId: string },
    ) {
        if (!client.user) return;

        client.to(`page:${data.pageId}`).emit('block:deleted', {
            blockId: data.blockId,
            userId: client.user.id,
        });
    }

    @SubscribeMessage('block:move')
    async handleBlockMove(
        @ConnectedSocket() client: AuthenticatedSocket,
        @MessageBody() data: { blockId: string; newParentId?: string; afterBlockId?: string; pageId: string },
    ) {
        if (!client.user) return;

        client.to(`page:${data.pageId}`).emit('block:moved', {
            blockId: data.blockId,
            newParentId: data.newParentId,
            afterBlockId: data.afterBlockId,
            userId: client.user.id,
        });
    }

    @SubscribeMessage('heartbeat')
    async handleHeartbeat(
        @ConnectedSocket() client: AuthenticatedSocket,
    ) {
        if (client.user && client.currentPageId) {
            await this.presenceService.heartbeat(client.currentPageId, client.user.id);
        }
    }

    // Utility methods to emit from other services
    emitToPage(pageId: string, event: string, data: any) {
        this.server.to(`page:${pageId}`).emit(event, data);
    }

    emitToUser(userId: string, event: string, data: any) {
        const sockets = this.connectedUsers.get(userId);
        if (sockets) {
            sockets.forEach((socketId) => {
                this.server.to(socketId).emit(event, data);
            });
        }
    }
}
