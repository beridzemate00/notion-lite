'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useCurrentUser, useLogout } from '@/hooks/use-auth';
import { useWorkspaces, useCreateWorkspace } from '@/hooks/use-workspaces';
import { useWorkspaceStore, Workspace } from '@/stores/workspace-store';
import {
    FileText, Plus, LogOut, ChevronRight,
    Users, FolderOpen, Search
} from 'lucide-react';

export default function DashboardPage() {
    const router = useRouter();
    const { data: user, isLoading: userLoading } = useCurrentUser();
    const { data: workspaces, isLoading: workspacesLoading } = useWorkspaces();
    const { mutate: createWorkspace, isPending: creating } = useCreateWorkspace();
    const { mutate: logout } = useLogout();
    const { setCurrentWorkspace } = useWorkspaceStore();

    const [showNewWorkspace, setShowNewWorkspace] = useState(false);
    const [newWorkspaceName, setNewWorkspaceName] = useState('');

    useEffect(() => {
        if (!userLoading && !user) {
            router.push('/login');
        }
    }, [user, userLoading, router]);

    const handleCreateWorkspace = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newWorkspaceName.trim()) return;

        createWorkspace(
            { name: newWorkspaceName },
            {
                onSuccess: () => {
                    setNewWorkspaceName('');
                    setShowNewWorkspace(false);
                },
            }
        );
    };

    const handleWorkspaceClick = (workspace: Workspace) => {
        setCurrentWorkspace(workspace);
        router.push(`/workspace/${workspace.id}`);
    };

    if (userLoading || workspacesLoading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-bg-secondary)' }}>
            {/* Header */}
            <header style={{
                backgroundColor: 'var(--color-bg-primary)',
                borderBottom: '1px solid var(--color-border)',
                padding: '12px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FileText size={24} style={{ color: 'var(--color-accent)' }} />
                    <span style={{ fontSize: '18px', fontWeight: 600 }}>Notion Lite</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {/* Search */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        backgroundColor: 'var(--color-bg-secondary)',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer'
                    }}>
                        <Search size={16} style={{ color: 'var(--color-text-tertiary)' }} />
                        <span style={{ color: 'var(--color-text-tertiary)', fontSize: '14px' }}>
                            Search...
                        </span>
                        <kbd style={{
                            padding: '2px 6px',
                            fontSize: '12px',
                            backgroundColor: 'var(--color-bg-tertiary)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--color-text-tertiary)'
                        }}>
                            ⌘K
                        </kbd>
                    </div>

                    {/* User menu */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="avatar">
                            {user?.avatarUrl ? (
                                <Image src={user.avatarUrl} alt={user.name} width={32} height={32} style={{ borderRadius: '50%' }} />
                            ) : (
                                user?.name?.charAt(0).toUpperCase()
                            )}
                        </div>
                        <button
                            className="btn btn-ghost"
                            style={{ padding: '8px' }}
                            onClick={() => logout()}
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="page-container" style={{ paddingTop: '48px' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '32px'
                }}>
                    <div>
                        <h1 style={{ fontSize: '28px', fontWeight: 600, marginBottom: '4px' }}>
                            Welcome back, {user?.name?.split(' ')[0]}!
                        </h1>
                        <p style={{ color: 'var(--color-text-secondary)' }}>
                            Select a workspace or create a new one to get started.
                        </p>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowNewWorkspace(true)}
                    >
                        <Plus size={18} />
                        New Workspace
                    </button>
                </div>

                {/* New Workspace Modal */}
                {showNewWorkspace && (
                    <div className="modal-overlay" onClick={() => setShowNewWorkspace(false)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <div style={{ padding: '24px' }}>
                                <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px' }}>
                                    Create a new workspace
                                </h2>
                                <form onSubmit={handleCreateWorkspace}>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="Workspace name"
                                        value={newWorkspaceName}
                                        onChange={(e) => setNewWorkspaceName(e.target.value)}
                                        autoFocus
                                        style={{ marginBottom: '16px' }}
                                    />
                                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() => setShowNewWorkspace(false)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={creating || !newWorkspaceName.trim()}
                                        >
                                            {creating ? 'Creating...' : 'Create'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Workspaces Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '16px'
                }}>
                    {workspaces?.map((workspace) => (
                        <div
                            key={workspace.id}
                            className="card"
                            style={{
                                cursor: 'pointer',
                                transition: 'all var(--transition-base)'
                            }}
                            onClick={() => handleWorkspaceClick(workspace)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: 'var(--radius-md)',
                                        backgroundColor: 'var(--color-bg-tertiary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '20px'
                                    }}>
                                        {workspace.icon || '📁'}
                                    </div>
                                    <div>
                                        <h3 style={{ fontWeight: 600, marginBottom: '2px' }}>
                                            {workspace.name}
                                        </h3>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            fontSize: '13px',
                                            color: 'var(--color-text-tertiary)'
                                        }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <FolderOpen size={14} />
                                                {workspace._count?.pages || 0} pages
                                            </span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Users size={14} />
                                                {workspace.members?.length || 1} members
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <ChevronRight size={20} style={{ color: 'var(--color-text-tertiary)' }} />
                            </div>
                        </div>
                    ))}

                    {/* Empty state */}
                    {(!workspaces || workspaces.length === 0) && (
                        <div style={{
                            gridColumn: '1 / -1',
                            textAlign: 'center',
                            padding: '60px 20px',
                            color: 'var(--color-text-tertiary)'
                        }}>
                            <FolderOpen size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                            <p style={{ fontSize: '16px', marginBottom: '8px' }}>No workspaces yet</p>
                            <p style={{ fontSize: '14px' }}>Create your first workspace to get started</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
