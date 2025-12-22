'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useCurrentUser, useLogout } from '@/hooks/use-auth';
import { useWorkspaces, useCreateWorkspace } from '@/hooks/use-workspaces';
import { useWorkspaceStore, Workspace } from '@/stores/workspace-store';
import {
    FileText, Plus, LogOut, ChevronRight,
    Users, FolderOpen, Search, X, Sparkles,
    Clock, ArrowRight, Star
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
    const [searchQuery, setSearchQuery] = useState('');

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

    const filteredWorkspaces = workspaces?.filter(w =>
        w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        searchQuery === ''
    );

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    if (userLoading || workspacesLoading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--gradient-subtle)'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="spinner spinner-lg" style={{ margin: '0 auto 16px' }} />
                    <p style={{ color: 'var(--color-text-tertiary)', fontSize: '14px' }}>
                        Loading your workspaces...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-bg-secondary)' }}>
            {/* Header */}
            <header style={{
                backgroundColor: 'var(--color-bg-primary)',
                borderBottom: '1px solid var(--color-border)',
                padding: '12px 28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'sticky',
                top: 0,
                zIndex: 50,
                backdropFilter: 'blur(var(--blur-md))'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--gradient-accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(99, 102, 241, 0.2)'
                    }}>
                        <FileText size={20} style={{ color: 'white' }} />
                    </div>
                    <span style={{ fontSize: '18px', fontWeight: 700 }}>Notion Lite</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {/* Search */}
                    <div className="search-box" style={{ minWidth: '280px' }}>
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Search workspaces..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery ? (
                            <button
                                onClick={() => setSearchQuery('')}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '4px',
                                    display: 'flex',
                                    color: 'var(--color-text-tertiary)'
                                }}
                            >
                                <X size={14} />
                            </button>
                        ) : (
                            <span className="kbd">⌘K</span>
                        )}
                    </div>

                    {/* User menu */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="avatar tooltip" data-tooltip={user?.email}>
                            {user?.avatarUrl ? (
                                <Image
                                    src={user.avatarUrl}
                                    alt={user.name}
                                    width={36}
                                    height={36}
                                    style={{ borderRadius: '50%' }}
                                />
                            ) : (
                                user?.name?.charAt(0).toUpperCase()
                            )}
                        </div>
                        <button
                            className="icon-btn"
                            onClick={() => logout()}
                            title="Log out"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 32px' }}>
                {/* Welcome section */}
                <div
                    className="animate-fadeInUp"
                    style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        marginBottom: '40px',
                        gap: '24px',
                        flexWrap: 'wrap'
                    }}
                >
                    <div>
                        <h1 style={{
                            fontSize: '32px',
                            fontWeight: 700,
                            marginBottom: '8px',
                            letterSpacing: '-0.02em'
                        }}>
                            {getGreeting()}, {user?.name?.split(' ')[0]}! 👋
                        </h1>
                        <p style={{
                            color: 'var(--color-text-secondary)',
                            fontSize: '16px'
                        }}>
                            Select a workspace or create a new one to get started
                        </p>
                    </div>
                    <button
                        className="btn btn-primary hover-lift"
                        onClick={() => setShowNewWorkspace(true)}
                        style={{ padding: '12px 20px' }}
                    >
                        <Plus size={18} />
                        New Workspace
                    </button>
                </div>

                {/* Quick Stats */}
                {workspaces && workspaces.length > 0 && (
                    <div
                        className="animate-fadeInUp"
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '16px',
                            marginBottom: '40px',
                            animationDelay: '50ms'
                        }}
                    >
                        <div className="card" style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            padding: '20px'
                        }}>
                            <div style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: 'var(--radius-lg)',
                                background: 'var(--color-accent-bg)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <FolderOpen size={22} style={{ color: 'var(--color-accent)' }} />
                            </div>
                            <div>
                                <p style={{
                                    fontSize: '24px',
                                    fontWeight: 700,
                                    lineHeight: 1.2
                                }}>
                                    {workspaces.length}
                                </p>
                                <p style={{
                                    fontSize: '13px',
                                    color: 'var(--color-text-tertiary)'
                                }}>
                                    Workspaces
                                </p>
                            </div>
                        </div>

                        <div className="card" style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            padding: '20px'
                        }}>
                            <div style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: 'var(--radius-lg)',
                                background: 'var(--color-success-bg)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <FileText size={22} style={{ color: 'var(--color-success)' }} />
                            </div>
                            <div>
                                <p style={{
                                    fontSize: '24px',
                                    fontWeight: 700,
                                    lineHeight: 1.2
                                }}>
                                    {workspaces.reduce((acc, w) => acc + (w._count?.pages || 0), 0)}
                                </p>
                                <p style={{
                                    fontSize: '13px',
                                    color: 'var(--color-text-tertiary)'
                                }}>
                                    Total Pages
                                </p>
                            </div>
                        </div>

                        <div className="card" style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            padding: '20px'
                        }}>
                            <div style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: 'var(--radius-lg)',
                                background: 'var(--color-warning-bg)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Clock size={22} style={{ color: 'var(--color-warning)' }} />
                            </div>
                            <div>
                                <p style={{
                                    fontSize: '24px',
                                    fontWeight: 700,
                                    lineHeight: 1.2
                                }}>
                                    Today
                                </p>
                                <p style={{
                                    fontSize: '13px',
                                    color: 'var(--color-text-tertiary)'
                                }}>
                                    Last active
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* New Workspace Modal */}
                {showNewWorkspace && (
                    <div className="modal-overlay" onClick={() => setShowNewWorkspace(false)}>
                        <div
                            className="modal-content animate-fadeIn"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div style={{ padding: '28px' }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    marginBottom: '24px'
                                }}>
                                    <div style={{
                                        width: '44px',
                                        height: '44px',
                                        borderRadius: 'var(--radius-lg)',
                                        background: 'var(--gradient-accent)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <Sparkles size={22} style={{ color: 'white' }} />
                                    </div>
                                    <div>
                                        <h2 style={{ fontSize: '20px', fontWeight: 600 }}>
                                            Create workspace
                                        </h2>
                                        <p style={{
                                            fontSize: '13px',
                                            color: 'var(--color-text-tertiary)'
                                        }}>
                                            A space for your notes and ideas
                                        </p>
                                    </div>
                                </div>
                                <form onSubmit={handleCreateWorkspace}>
                                    <div style={{ marginBottom: '20px' }}>
                                        <label style={{
                                            display: 'block',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            marginBottom: '8px'
                                        }}>
                                            Workspace name
                                        </label>
                                        <input
                                            type="text"
                                            className="input"
                                            placeholder="My awesome workspace"
                                            value={newWorkspaceName}
                                            onChange={(e) => setNewWorkspaceName(e.target.value)}
                                            autoFocus
                                            style={{
                                                padding: '12px 16px',
                                                fontSize: '15px'
                                            }}
                                        />
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        gap: '12px',
                                        justifyContent: 'flex-end'
                                    }}>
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
                                            {creating ? (
                                                <>
                                                    <div className="spinner spinner-sm" />
                                                    Creating...
                                                </>
                                            ) : (
                                                <>
                                                    Create
                                                    <ArrowRight size={16} />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Section header */}
                <div
                    className="animate-fadeInUp"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '20px',
                        animationDelay: '100ms'
                    }}
                >
                    <h2 style={{
                        fontSize: '18px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <Star size={20} style={{ color: 'var(--color-accent)' }} />
                        Your Workspaces
                    </h2>
                    {searchQuery && filteredWorkspaces && (
                        <span style={{
                            fontSize: '13px',
                            color: 'var(--color-text-tertiary)'
                        }}>
                            {filteredWorkspaces.length} result{filteredWorkspaces.length !== 1 ? 's' : ''}
                        </span>
                    )}
                </div>

                {/* Workspaces Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: '20px'
                }}>
                    {filteredWorkspaces?.map((workspace, index) => (
                        <div
                            key={workspace.id}
                            className="card hover-lift animate-fadeInUp"
                            style={{
                                cursor: 'pointer',
                                padding: '24px',
                                animationDelay: `${150 + index * 50}ms`
                            }}
                            onClick={() => handleWorkspaceClick(workspace)}
                        >
                            <div style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: 'space-between',
                                marginBottom: '16px'
                            }}>
                                <div style={{
                                    width: '52px',
                                    height: '52px',
                                    borderRadius: 'var(--radius-lg)',
                                    background: 'var(--gradient-subtle)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '26px',
                                    transition: 'transform var(--transition-fast)'
                                }}>
                                    {workspace.icon || '📁'}
                                </div>
                                <ChevronRight
                                    size={20}
                                    style={{
                                        color: 'var(--color-text-tertiary)',
                                        transition: 'transform var(--transition-fast)'
                                    }}
                                />
                            </div>
                            <h3 style={{
                                fontWeight: 600,
                                fontSize: '17px',
                                marginBottom: '8px'
                            }}>
                                {workspace.name}
                            </h3>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px',
                                fontSize: '13px',
                                color: 'var(--color-text-tertiary)'
                            }}>
                                <span style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}>
                                    <FolderOpen size={14} />
                                    {workspace._count?.pages || 0} pages
                                </span>
                                <span style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}>
                                    <Users size={14} />
                                    {workspace.members?.length || 1} member{(workspace.members?.length || 1) !== 1 ? 's' : ''}
                                </span>
                            </div>
                        </div>
                    ))}

                    {/* Empty state */}
                    {(!workspaces || workspaces.length === 0) && (
                        <div
                            className="animate-fadeInUp"
                            style={{
                                gridColumn: '1 / -1',
                                textAlign: 'center',
                                padding: '80px 24px'
                            }}
                        >
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: 'var(--radius-2xl)',
                                background: 'var(--gradient-subtle)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 24px'
                            }}>
                                <FolderOpen size={36} style={{ color: 'var(--color-text-tertiary)' }} />
                            </div>
                            <h3 style={{
                                fontSize: '20px',
                                fontWeight: 600,
                                marginBottom: '8px'
                            }}>
                                No workspaces yet
                            </h3>
                            <p style={{
                                color: 'var(--color-text-tertiary)',
                                fontSize: '15px',
                                marginBottom: '24px',
                                maxWidth: '320px',
                                margin: '0 auto 24px'
                            }}>
                                Create your first workspace to start organizing your notes and ideas
                            </p>
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowNewWorkspace(true)}
                                style={{ padding: '12px 24px' }}
                            >
                                <Sparkles size={18} />
                                Create your first workspace
                            </button>
                        </div>
                    )}

                    {/* No search results */}
                    {searchQuery && filteredWorkspaces?.length === 0 && workspaces && workspaces.length > 0 && (
                        <div
                            className="animate-fadeIn"
                            style={{
                                gridColumn: '1 / -1',
                                textAlign: 'center',
                                padding: '60px 24px'
                            }}
                        >
                            <Search
                                size={40}
                                style={{
                                    color: 'var(--color-text-tertiary)',
                                    marginBottom: '16px',
                                    opacity: 0.5
                                }}
                            />
                            <p style={{
                                color: 'var(--color-text-secondary)',
                                fontSize: '16px'
                            }}>
                                No workspaces found for &quot;{searchQuery}&quot;
                            </p>
                            <button
                                className="btn btn-ghost"
                                onClick={() => setSearchQuery('')}
                                style={{ marginTop: '12px' }}
                            >
                                Clear search
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
