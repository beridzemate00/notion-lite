'use client';

import { useEffect, useCallback } from 'react';
import { getSocket, connectSocket, joinPage, leavePage } from '@/lib/socket';
import { useEditorStore } from '@/stores/editor-store';
import { useQueryClient } from '@tanstack/react-query';
import type { PresenceUser } from '@/types';

export function useRealtime(pageId: string | null) {
    const queryClient = useQueryClient();
    const { setOnlineUsers, updateCursor } = useEditorStore();

    useEffect(() => {
        if (!pageId) return;

        const socket = connectSocket();

        // Join the page room
        joinPage(pageId);

        // Handle presence updates
        socket.on('presence:update', (data: { pageId: string; users: PresenceUser[] }) => {
            if (data.pageId === pageId) {
                setOnlineUsers(data.users);
            }
        });

        // Handle cursor updates
        socket.on('cursor:update', (data: { userId: string; blockId: string; position: number }) => {
            updateCursor(data.userId, {
                userName: '',
                blockId: data.blockId,
                position: data.position,
                color: '',
            });
        });

        // Handle block created
        socket.on('block:created', () => {
            queryClient.invalidateQueries({ queryKey: ['blocks', pageId] });
        });

        // Handle block updated
        socket.on('block:updated', () => {
            queryClient.invalidateQueries({ queryKey: ['blocks', pageId] });
        });

        // Handle block deleted
        socket.on('block:deleted', () => {
            queryClient.invalidateQueries({ queryKey: ['blocks', pageId] });
        });

        // Handle block moved
        socket.on('block:moved', () => {
            queryClient.invalidateQueries({ queryKey: ['blocks', pageId] });
        });

        // Handle page updates
        socket.on('page:updated', () => {
            queryClient.invalidateQueries({ queryKey: ['page', pageId] });
        });

        // Cleanup
        return () => {
            leavePage(pageId);
            socket.off('presence:update');
            socket.off('cursor:update');
            socket.off('block:created');
            socket.off('block:updated');
            socket.off('block:deleted');
            socket.off('block:moved');
            socket.off('page:updated');
        };
    }, [pageId, queryClient, setOnlineUsers, updateCursor]);

    const emitBlockChange = useCallback(
        (event: string, data: Record<string, unknown>) => {
            const socket = getSocket();
            if (socket) {
                socket.emit(event, { ...data, pageId });
            }
        },
        [pageId]
    );

    return { emitBlockChange };
}
