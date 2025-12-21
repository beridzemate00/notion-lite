import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api, { setAccessToken } from '@/lib/api';
import { endpoints } from '@/lib/config';
import { useAuthStore } from '@/stores/auth-store';
import { User, LoginCredentials, RegisterCredentials } from '@/types';

// Get current user
export function useCurrentUser() {
    const { setUser, setLoading } = useAuthStore();

    return useQuery({
        queryKey: ['currentUser'],
        queryFn: async () => {
            try {
                const { data } = await api.get<User>(endpoints.auth.me);
                setUser(data);
                return data;
            } catch (error) {
                setUser(null);
                throw error;
            } finally {
                setLoading(false);
            }
        },
        retry: false,
        staleTime: 5 * 60 * 1000,
    });
}

// Login mutation
export function useLogin() {
    const queryClient = useQueryClient();
    const { setUser } = useAuthStore();

    return useMutation({
        mutationFn: async (credentials: LoginCredentials) => {
            const { data } = await api.post<{ accessToken: string }>(
                endpoints.auth.login,
                credentials
            );
            setAccessToken(data.accessToken);
            return data;
        },
        onSuccess: async () => {
            const { data: user } = await api.get<User>(endpoints.auth.me);
            setUser(user);
            queryClient.invalidateQueries({ queryKey: ['currentUser'] });
        },
    });
}

// Register mutation
export function useRegister() {
    const queryClient = useQueryClient();
    const { setUser } = useAuthStore();

    return useMutation({
        mutationFn: async (credentials: RegisterCredentials) => {
            const { data } = await api.post<{ accessToken: string }>(
                endpoints.auth.register,
                credentials
            );
            setAccessToken(data.accessToken);
            return data;
        },
        onSuccess: async () => {
            const { data: user } = await api.get<User>(endpoints.auth.me);
            setUser(user);
            queryClient.invalidateQueries({ queryKey: ['currentUser'] });
        },
    });
}

// Logout mutation
export function useLogout() {
    const queryClient = useQueryClient();
    const { logout } = useAuthStore();

    return useMutation({
        mutationFn: async () => {
            await api.post(endpoints.auth.logout);
            setAccessToken(null);
        },
        onSuccess: () => {
            logout();
            queryClient.clear();
        },
    });
}
