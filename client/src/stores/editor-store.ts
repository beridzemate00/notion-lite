import { create } from 'zustand';

interface Cursor {
    userId: string;
    userName: string;
    avatarUrl?: string;
    blockId: string;
    position: number;
    color: string;
}

interface PresenceUser {
    id: string;
    name: string;
    avatarUrl?: string;
    cursor?: {
        blockId: string;
        position: number;
    };
}

interface EditorState {
    // Editor mode
    isEditing: boolean;
    setEditing: (editing: boolean) => void;

    // Presence
    onlineUsers: PresenceUser[];
    setOnlineUsers: (users: PresenceUser[]) => void;
    addOnlineUser: (user: PresenceUser) => void;
    removeOnlineUser: (userId: string) => void;

    // Cursors
    cursors: Map<string, Cursor>;
    updateCursor: (userId: string, cursor: Omit<Cursor, 'userId'>) => void;
    removeCursor: (userId: string) => void;
    clearCursors: () => void;

    // Comments panel
    showComments: boolean;
    toggleComments: () => void;
    setShowComments: (show: boolean) => void;

    // Version history
    showVersionHistory: boolean;
    toggleVersionHistory: () => void;
    setShowVersionHistory: (show: boolean) => void;
}

// Generate consistent colors for users
const userColors = [
    '#ef4444', '#f97316', '#f59e0b', '#84cc16',
    '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6',
    '#6366f1', '#8b5cf6', '#a855f7', '#ec4899',
];

const getUserColor = (userId: string): string => {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
        hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    return userColors[Math.abs(hash) % userColors.length];
};

export const useEditorStore = create<EditorState>((set) => ({
    isEditing: false,
    setEditing: (isEditing) => set({ isEditing }),

    onlineUsers: [],
    setOnlineUsers: (onlineUsers) => set({ onlineUsers }),
    addOnlineUser: (user) =>
        set((state) => ({
            onlineUsers: state.onlineUsers.some((u) => u.id === user.id)
                ? state.onlineUsers
                : [...state.onlineUsers, user],
        })),
    removeOnlineUser: (userId) =>
        set((state) => ({
            onlineUsers: state.onlineUsers.filter((u) => u.id !== userId),
        })),

    cursors: new Map(),
    updateCursor: (userId, cursor) =>
        set((state) => {
            const newCursors = new Map(state.cursors);
            newCursors.set(userId, {
                userId,
                ...cursor,
                color: getUserColor(userId),
            });
            return { cursors: newCursors };
        }),
    removeCursor: (userId) =>
        set((state) => {
            const newCursors = new Map(state.cursors);
            newCursors.delete(userId);
            return { cursors: newCursors };
        }),
    clearCursors: () => set({ cursors: new Map() }),

    showComments: false,
    toggleComments: () => set((state) => ({ showComments: !state.showComments })),
    setShowComments: (showComments) => set({ showComments }),

    showVersionHistory: false,
    toggleVersionHistory: () =>
        set((state) => ({ showVersionHistory: !state.showVersionHistory })),
    setShowVersionHistory: (showVersionHistory) => set({ showVersionHistory }),
}));
