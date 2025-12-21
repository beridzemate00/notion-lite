import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { endpoints } from '@/lib/config';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { Page } from '@/types';

// Get pages by workspace
export function usePages(workspaceId: string) {
    const { setPages } = useWorkspaceStore();

    return useQuery({
        queryKey: ['pages', workspaceId],
        queryFn: async () => {
            const { data } = await api.get<Page[]>(endpoints.pages.listByWorkspace(workspaceId));
            setPages(data);
            return data;
        },
        enabled: !!workspaceId,
    });
}

// Get single page
export function usePage(id: string) {
    const { setCurrentPage } = useWorkspaceStore();

    return useQuery({
        queryKey: ['page', id],
        queryFn: async () => {
            const { data } = await api.get<Page>(endpoints.pages.get(id));
            setCurrentPage(data);
            return data;
        },
        enabled: !!id,
    });
}

// Create page
export function useCreatePage() {
    const queryClient = useQueryClient();
    const { addPage } = useWorkspaceStore();

    return useMutation({
        mutationFn: async ({
            workspaceId,
            ...payload
        }: {
            workspaceId: string;
            title?: string;
            icon?: string;
            parentId?: string;
        }) => {
            const { data } = await api.post<Page>(
                endpoints.pages.create(workspaceId),
                payload
            );
            return data;
        },
        onSuccess: (page) => {
            addPage(page);
            queryClient.invalidateQueries({ queryKey: ['pages', page.workspaceId] });
        },
    });
}

// Update page
export function useUpdatePage() {
    const queryClient = useQueryClient();
    const { updatePage } = useWorkspaceStore();

    return useMutation({
        mutationFn: async ({
            id,
            ...payload
        }: {
            id: string;
            title?: string;
            icon?: string;
            coverUrl?: string;
            parentId?: string;
        }) => {
            const { data } = await api.patch<Page>(endpoints.pages.update(id), payload);
            return data;
        },
        onSuccess: (page) => {
            updatePage(page.id, page);
            queryClient.invalidateQueries({ queryKey: ['page', page.id] });
            queryClient.invalidateQueries({ queryKey: ['pages'] });
        },
    });
}

// Delete page
export function useDeletePage() {
    const queryClient = useQueryClient();
    const { removePage } = useWorkspaceStore();

    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(endpoints.pages.delete(id));
            return id;
        },
        onSuccess: (id) => {
            removePage(id);
            queryClient.invalidateQueries({ queryKey: ['pages'] });
        },
    });
}

// Duplicate page
export function useDuplicatePage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const { data } = await api.post<Page>(endpoints.pages.duplicate(id));
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
        },
    });
}

// Move page
export function useMovePage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            parentId,
            afterPageId,
        }: {
            id: string;
            parentId?: string | null;
            afterPageId?: string | null;
        }) => {
            const { data } = await api.patch<Page>(endpoints.pages.move(id), {
                parentId,
                afterPageId,
            });
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
        },
    });
}

// Update share settings
export function useUpdatePageShare() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, isPublic }: { id: string; isPublic: boolean }) => {
            const { data } = await api.patch(endpoints.pages.share(id), { isPublic });
            return data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['page', id] });
        },
    });
}
