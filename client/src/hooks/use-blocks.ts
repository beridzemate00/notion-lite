import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { endpoints } from '@/lib/config';
import { Block } from '@/types';

// Get blocks by page
export function useBlocks(pageId: string) {
    return useQuery({
        queryKey: ['blocks', pageId],
        queryFn: async () => {
            const { data } = await api.get<Block[]>(endpoints.blocks.listByPage(pageId));
            return data;
        },
        enabled: !!pageId,
    });
}

// Create block
export function useCreateBlock() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            pageId,
            type,
            content,
            parentId,
            afterBlockId,
        }: {
            pageId: string;
            type: string;
            content: Record<string, unknown>;
            parentId?: string;
            afterBlockId?: string;
        }) => {
            const { data } = await api.post<Block>(endpoints.blocks.create(pageId), {
                type,
                content,
                parentId,
                afterBlockId,
            });
            return data;
        },
        onSuccess: (block) => {
            queryClient.invalidateQueries({ queryKey: ['blocks', block.pageId] });
        },
    });
}

// Update block
export function useUpdateBlock() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            pageId,
            type,
            content,
        }: {
            id: string;
            pageId: string;
            type?: string;
            content?: Record<string, unknown>;
        }) => {
            const { data } = await api.patch<Block>(endpoints.blocks.update(id), {
                type,
                content,
            });
            return { ...data, pageId };
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['blocks', data.pageId] });
        },
    });
}

// Delete block
export function useDeleteBlock() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, pageId }: { id: string; pageId: string }) => {
            await api.delete(endpoints.blocks.delete(id));
            return { id, pageId };
        },
        onSuccess: ({ pageId }) => {
            queryClient.invalidateQueries({ queryKey: ['blocks', pageId] });
        },
    });
}

// Move block
export function useMoveBlock() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            pageId,
            parentId,
            afterBlockId,
        }: {
            id: string;
            pageId: string;
            parentId?: string | null;
            afterBlockId?: string | null;
        }) => {
            const { data } = await api.patch<Block>(endpoints.blocks.move(id), {
                parentId,
                afterBlockId,
            });
            return { ...data, pageId };
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['blocks', data.pageId] });
        },
    });
}
