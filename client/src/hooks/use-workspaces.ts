import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { endpoints } from '@/lib/config';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { Workspace } from '@/types';

// Get all workspaces
export function useWorkspaces() {
    const { setWorkspaces } = useWorkspaceStore();

    return useQuery({
        queryKey: ['workspaces'],
        queryFn: async () => {
            const { data } = await api.get<Workspace[]>(endpoints.workspaces.list);
            setWorkspaces(data);
            return data;
        },
    });
}

// Get single workspace
export function useWorkspace(id: string) {
    return useQuery({
        queryKey: ['workspace', id],
        queryFn: async () => {
            const { data } = await api.get<Workspace>(endpoints.workspaces.get(id));
            return data;
        },
        enabled: !!id,
    });
}

// Create workspace
export function useCreateWorkspace() {
    const queryClient = useQueryClient();
    const { addWorkspace } = useWorkspaceStore();

    return useMutation({
        mutationFn: async (payload: { name: string; icon?: string }) => {
            const { data } = await api.post<Workspace>(endpoints.workspaces.create, payload);
            return data;
        },
        onSuccess: (workspace) => {
            addWorkspace(workspace);
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
        },
    });
}

// Update workspace
export function useUpdateWorkspace() {
    const queryClient = useQueryClient();
    const { updateWorkspace } = useWorkspaceStore();

    return useMutation({
        mutationFn: async ({ id, ...payload }: { id: string; name?: string; icon?: string }) => {
            const { data } = await api.patch<Workspace>(endpoints.workspaces.update(id), payload);
            return data;
        },
        onSuccess: (workspace) => {
            updateWorkspace(workspace.id, workspace);
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
            queryClient.invalidateQueries({ queryKey: ['workspace', workspace.id] });
        },
    });
}

// Delete workspace
export function useDeleteWorkspace() {
    const queryClient = useQueryClient();
    const { removeWorkspace } = useWorkspaceStore();

    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(endpoints.workspaces.delete(id));
            return id;
        },
        onSuccess: (id) => {
            removeWorkspace(id);
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
        },
    });
}

// Invite member
export function useInviteMember() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            workspaceId,
            email,
            role,
        }: {
            workspaceId: string;
            email: string;
            role?: string;
        }) => {
            const { data } = await api.post(endpoints.workspaces.inviteMember(workspaceId), {
                email,
                role,
            });
            return data;
        },
        onSuccess: (_, { workspaceId }) => {
            queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] });
        },
    });
}

// Remove member
export function useRemoveMember() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            workspaceId,
            userId,
        }: {
            workspaceId: string;
            userId: string;
        }) => {
            await api.delete(endpoints.workspaces.removeMember(workspaceId, userId));
        },
        onSuccess: (_, { workspaceId }) => {
            queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] });
        },
    });
}
