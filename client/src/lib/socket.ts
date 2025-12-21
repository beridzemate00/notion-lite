'use client';

import { io, Socket } from 'socket.io-client';
import { WS_URL } from './config';
import { getAccessToken } from './api';

let socket: Socket | null = null;

export const getSocket = (): Socket | null => socket;

export const connectSocket = (): Socket => {
    if (socket?.connected) {
        return socket;
    }

    socket = io(WS_URL, {
        auth: {
            token: getAccessToken(),
        },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
        console.log('Socket connected');
    });

    socket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
    });

    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const joinPage = (pageId: string) => {
    if (socket?.connected) {
        socket.emit('join:page', { pageId });
    }
};

export const leavePage = (pageId: string) => {
    if (socket?.connected) {
        socket.emit('leave:page', { pageId });
    }
};

export const emitCursorMove = (pageId: string, blockId: string, position: number) => {
    if (socket?.connected) {
        socket.emit('cursor:move', { pageId, blockId, position });
    }
};

export const emitBlockCreate = (pageId: string, block: Record<string, unknown>, afterBlockId?: string) => {
    if (socket?.connected) {
        socket.emit('block:create', { pageId, block, afterBlockId });
    }
};

export const emitBlockUpdate = (pageId: string, blockId: string, content: Record<string, unknown>) => {
    if (socket?.connected) {
        socket.emit('block:update', { pageId, blockId, content });
    }
};

export const emitBlockDelete = (pageId: string, blockId: string) => {
    if (socket?.connected) {
        socket.emit('block:delete', { pageId, blockId });
    }
};

export const emitBlockMove = (
    pageId: string,
    blockId: string,
    newParentId?: string,
    afterBlockId?: string
) => {
    if (socket?.connected) {
        socket.emit('block:move', { pageId, blockId, newParentId, afterBlockId });
    }
};

export default socket;
