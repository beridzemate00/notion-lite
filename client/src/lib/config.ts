// API Configuration
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000';

// API endpoints
export const endpoints = {
    auth: {
        register: '/api/auth/register',
        login: '/api/auth/login',
        logout: '/api/auth/logout',
        refresh: '/api/auth/refresh',
        me: '/api/auth/me',
    },
    users: {
        search: '/api/users/search',
        get: (id: string) => `/api/users/${id}`,
        update: (id: string) => `/api/users/${id}`,
    },
    workspaces: {
        list: '/api/workspaces',
        create: '/api/workspaces',
        get: (id: string) => `/api/workspaces/${id}`,
        update: (id: string) => `/api/workspaces/${id}`,
        delete: (id: string) => `/api/workspaces/${id}`,
        members: (id: string) => `/api/workspaces/${id}/members`,
        inviteMember: (id: string) => `/api/workspaces/${id}/members`,
        updateMember: (workspaceId: string, userId: string) => `/api/workspaces/${workspaceId}/members/${userId}`,
        removeMember: (workspaceId: string, userId: string) => `/api/workspaces/${workspaceId}/members/${userId}`,
    },
    pages: {
        listByWorkspace: (workspaceId: string) => `/api/workspaces/${workspaceId}/pages`,
        create: (workspaceId: string) => `/api/workspaces/${workspaceId}/pages`,
        get: (id: string) => `/api/pages/${id}`,
        update: (id: string) => `/api/pages/${id}`,
        delete: (id: string) => `/api/pages/${id}`,
        duplicate: (id: string) => `/api/pages/${id}/duplicate`,
        move: (id: string) => `/api/pages/${id}/move`,
        share: (id: string) => `/api/pages/${id}/share`,
    },
    blocks: {
        listByPage: (pageId: string) => `/api/pages/${pageId}/blocks`,
        create: (pageId: string) => `/api/pages/${pageId}/blocks`,
        update: (id: string) => `/api/blocks/${id}`,
        delete: (id: string) => `/api/blocks/${id}`,
        move: (id: string) => `/api/blocks/${id}/move`,
        addChild: (id: string) => `/api/blocks/${id}/children`,
    },
    comments: {
        listByPage: (pageId: string) => `/api/pages/${pageId}/comments`,
        create: (pageId: string) => `/api/pages/${pageId}/comments`,
        listByBlock: (blockId: string) => `/api/blocks/${blockId}/comments`,
        update: (id: string) => `/api/comments/${id}`,
        delete: (id: string) => `/api/comments/${id}`,
        resolve: (id: string) => `/api/comments/${id}/resolve`,
    },
    versions: {
        list: (pageId: string) => `/api/pages/${pageId}/versions`,
        get: (pageId: string, versionId: string) => `/api/pages/${pageId}/versions/${versionId}`,
        create: (pageId: string) => `/api/pages/${pageId}/versions`,
        restore: (pageId: string, versionId: string) => `/api/pages/${pageId}/versions/${versionId}/restore`,
    },
    upload: {
        upload: '/api/upload',
        delete: (id: string) => `/api/upload/${id}`,
    },
};
