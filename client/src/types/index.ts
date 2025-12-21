// User types
export interface User {
    id: string;
    email: string;
    name: string;
    avatarUrl?: string;
    createdAt?: string;
}

// Auth types
export interface AuthTokens {
    accessToken: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterCredentials {
    email: string;
    password: string;
    name: string;
}

// Workspace types
export interface Workspace {
    id: string;
    name: string;
    icon?: string;
    createdAt: string;
    updatedAt: string;
    members?: WorkspaceMember[];
    _count?: { pages: number };
}

export interface WorkspaceMember {
    id: string;
    workspaceId: string;
    userId: string;
    role: 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';
    joinedAt: string;
    user: User;
}

// Page types
export interface Page {
    id: string;
    workspaceId: string;
    parentId?: string;
    title: string;
    icon?: string;
    coverUrl?: string;
    isPublic: boolean;
    publicToken?: string;
    position: number;
    createdById: string;
    createdAt: string;
    updatedAt: string;
    deletedAt?: string;
    createdBy?: User;
    children?: Page[];
    blocks?: Block[];
    _count?: { children: number; blocks: number; comments: number };
}

// Block types
export type BlockType =
    | 'paragraph'
    | 'heading1'
    | 'heading2'
    | 'heading3'
    | 'bulletList'
    | 'numberedList'
    | 'todoList'
    | 'quote'
    | 'callout'
    | 'divider'
    | 'code'
    | 'image'
    | 'video'
    | 'file'
    | 'table'
    | 'toggle'
    | 'embed';

export interface Block {
    id: string;
    pageId: string;
    parentId?: string;
    type: BlockType;
    content: Record<string, unknown>;
    position: number;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    children?: Block[];
}

// Comment types
export interface Comment {
    id: string;
    pageId: string;
    blockId?: string;
    parentId?: string;
    content: string;
    resolved: boolean;
    resolvedAt?: string;
    authorId: string;
    createdAt: string;
    updatedAt: string;
    author: User;
    replies?: Comment[];
}

// Version types
export interface PageVersion {
    id: string;
    pageId: string;
    title: string;
    snapshot: {
        blocks: Block[];
    };
    createdAt: string;
}

// File upload types
export interface FileUpload {
    id: string;
    url: string;
    originalName: string;
    mimeType: string;
    size: number;
}

// Presence types
export interface PresenceUser {
    id: string;
    name: string;
    avatarUrl?: string;
    cursor?: {
        blockId: string;
        position: number;
    };
    lastSeen?: number;
}

// API Response types
export interface ApiError {
    message: string;
    statusCode: number;
    error?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
}
