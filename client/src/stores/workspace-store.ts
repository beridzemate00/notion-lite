import { create } from 'zustand';

export interface WorkspaceMember {
    id: string;
    userId: string;
    role: string;
}

export interface Workspace {
    id: string;
    name: string;
    icon?: string;
    members?: WorkspaceMember[];
    _count?: { pages: number };
}

export interface Page {
    id: string;
    title: string;
    icon?: string;
    coverUrl?: string;
    parentId?: string;
    children?: Page[];
    isPublic?: boolean;
}

interface WorkspaceState {
    workspaces: Workspace[];
    currentWorkspace: Workspace | null;
    pages: Page[];
    currentPage: Page | null;
    sidebarOpen: boolean;

    setWorkspaces: (workspaces: Workspace[]) => void;
    setCurrentWorkspace: (workspace: Workspace | null) => void;
    addWorkspace: (workspace: Workspace) => void;
    updateWorkspace: (id: string, data: Partial<Workspace>) => void;
    removeWorkspace: (id: string) => void;

    setPages: (pages: Page[]) => void;
    setCurrentPage: (page: Page | null) => void;
    addPage: (page: Page) => void;
    updatePage: (id: string, data: Partial<Page>) => void;
    removePage: (id: string) => void;

    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
    workspaces: [],
    currentWorkspace: null,
    pages: [],
    currentPage: null,
    sidebarOpen: true,

    setWorkspaces: (workspaces) => set({ workspaces }),
    setCurrentWorkspace: (currentWorkspace) => set({ currentWorkspace }),
    addWorkspace: (workspace) =>
        set((state) => ({ workspaces: [...state.workspaces, workspace] })),
    updateWorkspace: (id, data) =>
        set((state) => ({
            workspaces: state.workspaces.map((w) =>
                w.id === id ? { ...w, ...data } : w
            ),
            currentWorkspace:
                state.currentWorkspace?.id === id
                    ? { ...state.currentWorkspace, ...data }
                    : state.currentWorkspace,
        })),
    removeWorkspace: (id) =>
        set((state) => ({
            workspaces: state.workspaces.filter((w) => w.id !== id),
            currentWorkspace:
                state.currentWorkspace?.id === id ? null : state.currentWorkspace,
        })),

    setPages: (pages) => set({ pages }),
    setCurrentPage: (currentPage) => set({ currentPage }),
    addPage: (page) => set((state) => ({ pages: [...state.pages, page] })),
    updatePage: (id, data) =>
        set((state) => ({
            pages: state.pages.map((p) => (p.id === id ? { ...p, ...data } : p)),
            currentPage:
                state.currentPage?.id === id
                    ? { ...state.currentPage, ...data }
                    : state.currentPage,
        })),
    removePage: (id) =>
        set((state) => ({
            pages: state.pages.filter((p) => p.id !== id),
            currentPage: state.currentPage?.id === id ? null : state.currentPage,
        })),

    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}));
