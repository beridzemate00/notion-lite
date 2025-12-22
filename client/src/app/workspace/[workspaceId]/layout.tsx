'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useCurrentUser, useLogout } from '@/hooks/use-auth';
import { useWorkspace } from '@/hooks/use-workspaces';
import { usePages, useCreatePage, useDeletePage, useUpdatePage } from '@/hooks/use-pages';
import { useWorkspaceStore, Page } from '@/stores/workspace-store';
import {
    Plus, ChevronDown, ChevronRight, Settings,
    Search, LogOut, File, MoreHorizontal, Trash2,
    Edit3, Copy, FolderPlus, X, Sparkles
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface ContextMenuProps {
    x: number;
    y: number;
    page: Page;
    onClose: () => void;
    onRename: () => void;
    onDelete: () => void;
    onCreateSubpage: () => void;
    onDuplicate: () => void;
}

function ContextMenu({ x, y, onClose, onRename, onDelete, onCreateSubpage, onDuplicate }: ContextMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                onClose();
            }
        };
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [onClose]);

    // Adjust position if menu would go off screen
    const adjustedX = Math.min(x, window.innerWidth - 200);
    const adjustedY = Math.min(y, window.innerHeight - 200);

    return (
        <div
            ref={menuRef}
            className="animate-fadeIn"
            style={{
                position: 'fixed',
                top: adjustedY,
                left: adjustedX,
                backgroundColor: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-xl)',
                zIndex: 1000,
                minWidth: '200px',
                padding: '6px',
                backdropFilter: 'blur(var(--blur-md))',
            }}
        >
            <button
                className="context-menu-item"
                onClick={() => { onRename(); onClose(); }}
            >
                <Edit3 size={15} />
                <span>Rename</span>
            </button>
            <button
                className="context-menu-item"
                onClick={() => { onCreateSubpage(); onClose(); }}
            >
                <FolderPlus size={15} />
                <span>Create subpage</span>
            </button>
            <button
                className="context-menu-item"
                onClick={() => { onDuplicate(); onClose(); }}
            >
                <Copy size={15} />
                <span>Duplicate</span>
            </button>
            <div className="divider" />
            <button
                className="context-menu-item danger"
                onClick={() => { onDelete(); onClose(); }}
            >
                <Trash2 size={15} />
                <span>Delete</span>
            </button>
        </div>
    );
}

// Delete Confirmation Modal
function DeleteModal({
    pageName,
    onConfirm,
    onCancel
}: {
    pageName: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div
                className="modal-content animate-fadeIn"
                onClick={(e) => e.stopPropagation()}
                style={{ maxWidth: '400px' }}
            >
                <div style={{ padding: '24px' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '48px',
                        height: '48px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'var(--color-error-bg)',
                        margin: '0 auto 16px'
                    }}>
                        <Trash2 size={24} style={{ color: 'var(--color-error)' }} />
                    </div>
                    <h3 style={{
                        fontSize: '18px',
                        fontWeight: 600,
                        textAlign: 'center',
                        marginBottom: '8px'
                    }}>
                        Delete page?
                    </h3>
                    <p style={{
                        textAlign: 'center',
                        color: 'var(--color-text-secondary)',
                        fontSize: '14px',
                        marginBottom: '24px'
                    }}>
                        &quot;{pageName}&quot; will be permanently deleted. This action cannot be undone.
                    </p>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            className="btn btn-secondary"
                            onClick={onCancel}
                            style={{ flex: 1 }}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-danger"
                            onClick={onConfirm}
                            style={{ flex: 1 }}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

interface PageTreeProps {
    page: Page;
    level?: number;
    currentPageId?: string;
    workspaceId: string;
    onContextMenu: (e: React.MouseEvent, page: Page) => void;
}

function PageTreeItem({ page, level = 0, currentPageId, workspaceId, onContextMenu }: PageTreeProps) {
    const router = useRouter();
    const [expanded, setExpanded] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(page.title || 'Untitled');
    const inputRef = useRef<HTMLInputElement>(null);

    const { mutate: updatePage } = useUpdatePage();

    const hasChildren = page.children && page.children.length > 0;
    const isActive = currentPageId === page.id;

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const handleRename = () => {
        if (editTitle.trim() && editTitle !== page.title) {
            updatePage({ id: page.id, title: editTitle.trim() });
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleRename();
        } else if (e.key === 'Escape') {
            setEditTitle(page.title || 'Untitled');
            setIsEditing(false);
        }
    };

    return (
        <div className="animate-fadeIn" style={{ animationDelay: `${level * 30}ms` }}>
            <div
                className={`page-tree-item ${isActive ? 'active' : ''}`}
                style={{ paddingLeft: `${12 + level * 16}px` }}
                onClick={() => !isEditing && router.push(`/workspace/${workspaceId}/page/${page.id}`)}
                onContextMenu={(e) => onContextMenu(e, page)}
                onDoubleClick={(e) => {
                    e.stopPropagation();
                    setIsEditing(true);
                }}
            >
                {hasChildren ? (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setExpanded(!expanded);
                        }}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '4px',
                            borderRadius: 'var(--radius-sm)',
                            color: 'inherit',
                            transition: 'all var(--transition-fast)'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <span style={{
                            transition: 'transform var(--transition-fast)',
                            transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)'
                        }}>
                            <ChevronDown size={14} />
                        </span>
                    </button>
                ) : (
                    <div style={{ width: '22px' }} />
                )}
                <span className="icon" style={{
                    transition: 'transform var(--transition-fast)',
                    display: 'inline-block'
                }}>
                    {page.icon || '📄'}
                </span>
                {isEditing ? (
                    <input
                        ref={inputRef}
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={handleRename}
                        onKeyDown={handleKeyDown}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            flex: 1,
                            padding: '4px 8px',
                            fontSize: '13px',
                            border: '2px solid var(--color-accent)',
                            borderRadius: 'var(--radius-md)',
                            outline: 'none',
                            backgroundColor: 'var(--color-bg-primary)',
                            color: 'var(--color-text-primary)',
                            boxShadow: '0 0 0 3px var(--color-accent-bg)'
                        }}
                    />
                ) : (
                    <span className="title">{page.title || 'Untitled'}</span>
                )}
                <button
                    className="page-tree-actions icon-btn"
                    onClick={(e) => {
                        e.stopPropagation();
                        onContextMenu(e, page);
                    }}
                    style={{
                        width: '24px',
                        height: '24px',
                        opacity: 0,
                    }}
                >
                    <MoreHorizontal size={14} />
                </button>
            </div>
            {hasChildren && expanded && (
                <div style={{
                    overflow: 'hidden',
                    animation: 'slideDown var(--transition-fast) ease-out'
                }}>
                    {page.children?.map((child: Page) => (
                        <PageTreeItem
                            key={child.id}
                            page={child}
                            level={level + 1}
                            currentPageId={currentPageId}
                            workspaceId={workspaceId}
                            onContextMenu={onContextMenu}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function WorkspaceLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const params = useParams();
    const workspaceId = params.workspaceId as string;

    const { data: user, isLoading: userLoading } = useCurrentUser();
    const { data: workspace } = useWorkspace(workspaceId);
    const { data: pages } = usePages(workspaceId);
    const { mutate: createPage, isPending: creatingPage } = useCreatePage();
    const { mutate: deletePage } = useDeletePage();
    const { mutate: logout } = useLogout();
    const { sidebarOpen, currentPage } = useWorkspaceStore();

    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; page: Page } | null>(null);
    const [deleteModal, setDeleteModal] = useState<{ page: Page } | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!userLoading && !user) {
            router.push('/login');
        }
    }, [user, userLoading, router]);

    const handleNewPage = () => {
        createPage(
            { workspaceId },
            {
                onSuccess: (page) => {
                    router.push(`/workspace/${workspaceId}/page/${page.id}`);
                },
            }
        );
    };

    const handleContextMenu = (e: React.MouseEvent, page: Page) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu({ x: e.clientX, y: e.clientY, page });
    };

    const handleCreateSubpage = (parentId: string) => {
        createPage(
            { workspaceId, parentId },
            {
                onSuccess: (page) => {
                    router.push(`/workspace/${workspaceId}/page/${page.id}`);
                },
            }
        );
    };

    const handleDeletePage = (page: Page) => {
        setDeleteModal({ page });
    };

    const confirmDelete = () => {
        if (deleteModal) {
            deletePage(deleteModal.page.id, {
                onSuccess: () => {
                    if (currentPage?.id === deleteModal.page.id) {
                        router.push(`/workspace/${workspaceId}`);
                    }
                },
            });
            setDeleteModal(null);
        }
    };

    const handleDuplicate = () => {
        // TODO: Implement duplicate using useDuplicatePage hook
        alert('Duplicate feature coming soon!');
    };

    // Filter pages based on search
    const filteredPages = pages?.filter(page =>
        page.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        searchQuery === ''
    );

    if (userLoading) {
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
                        Loading workspace...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            {/* Context Menu */}
            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    page={contextMenu.page}
                    onClose={() => setContextMenu(null)}
                    onRename={() => {
                        alert('Double-click on the page title in the sidebar to rename');
                    }}
                    onDelete={() => handleDeletePage(contextMenu.page)}
                    onCreateSubpage={() => handleCreateSubpage(contextMenu.page.id)}
                    onDuplicate={handleDuplicate}
                />
            )}

            {/* Delete Confirmation Modal */}
            {deleteModal && (
                <DeleteModal
                    pageName={deleteModal.page.title || 'Untitled'}
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleteModal(null)}
                />
            )}

            {/* Sidebar */}
            {sidebarOpen && (
                <div className="sidebar animate-slideInLeft">
                    {/* Workspace header */}
                    <div className="sidebar-header">
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <Link
                                href="/dashboard"
                                className="hover-scale"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    textDecoration: 'none',
                                    color: 'inherit'
                                }}
                            >
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--gradient-accent)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '16px',
                                    boxShadow: 'var(--shadow-sm)'
                                }}>
                                    {workspace?.icon || '📁'}
                                </div>
                                <span style={{
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    maxWidth: '140px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {workspace?.name}
                                </span>
                            </Link>
                            <button
                                className="icon-btn"
                                onClick={() => {/* settings */ }}
                                title="Settings"
                            >
                                <Settings size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Search */}
                    <div style={{ padding: '12px 12px 0' }}>
                        <div className="search-box">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="Search pages..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: '2px',
                                        display: 'flex',
                                        color: 'var(--color-text-tertiary)'
                                    }}
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Pages */}
                    <div className="sidebar-content">
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '16px 12px 10px',
                            fontSize: '11px',
                            fontWeight: 600,
                            color: 'var(--color-text-tertiary)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            <span>Pages</span>
                            <button
                                className="icon-btn"
                                style={{ width: '24px', height: '24px' }}
                                onClick={handleNewPage}
                                title="New page"
                                disabled={creatingPage}
                            >
                                {creatingPage ? (
                                    <div className="spinner spinner-sm" />
                                ) : (
                                    <Plus size={14} />
                                )}
                            </button>
                        </div>

                        {/* Page tree */}
                        {filteredPages?.map((page) => (
                            <PageTreeItem
                                key={page.id}
                                page={page}
                                currentPageId={currentPage?.id}
                                workspaceId={workspaceId}
                                onContextMenu={handleContextMenu}
                            />
                        ))}

                        {/* Empty state */}
                        {(!pages || pages.length === 0) && (
                            <div className="empty-state" style={{ padding: '32px 16px' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--gradient-subtle)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '16px'
                                }}>
                                    <File size={24} style={{ color: 'var(--color-text-tertiary)' }} />
                                </div>
                                <p className="empty-state-title" style={{ fontSize: '14px' }}>No pages yet</p>
                                <p className="empty-state-description" style={{ fontSize: '13px', marginBottom: '16px' }}>
                                    Create your first page to get started
                                </p>
                                <button
                                    className="btn btn-primary"
                                    style={{ fontSize: '13px', padding: '8px 16px' }}
                                    onClick={handleNewPage}
                                    disabled={creatingPage}
                                >
                                    <Sparkles size={14} />
                                    {creatingPage ? 'Creating...' : 'Create page'}
                                </button>
                            </div>
                        )}

                        {/* No search results */}
                        {searchQuery && filteredPages?.length === 0 && pages && pages.length > 0 && (
                            <div className="empty-state" style={{ padding: '24px 16px' }}>
                                <Search size={24} style={{ color: 'var(--color-text-tertiary)', marginBottom: '12px' }} />
                                <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)' }}>
                                    No pages found for &quot;{searchQuery}&quot;
                                </p>
                            </div>
                        )}
                    </div>

                    {/* User footer */}
                    <div className="sidebar-footer">
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div className="avatar avatar-sm">
                                    {user?.avatarUrl ? (
                                        <Image
                                            src={user.avatarUrl}
                                            alt={user.name}
                                            width={28}
                                            height={28}
                                            style={{ borderRadius: '50%' }}
                                        />
                                    ) : (
                                        user?.name?.charAt(0).toUpperCase()
                                    )}
                                </div>
                                <div>
                                    <span style={{
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        display: 'block',
                                        maxWidth: '130px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}>
                                        {user?.name}
                                    </span>
                                    <span style={{
                                        fontSize: '11px',
                                        color: 'var(--color-text-tertiary)',
                                        display: 'block'
                                    }}>
                                        {user?.email?.split('@')[0]}
                                    </span>
                                </div>
                            </div>
                            <button
                                className="icon-btn"
                                onClick={() => logout()}
                                title="Log out"
                            >
                                <LogOut size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main content */}
            <div style={{
                flex: 1,
                overflow: 'auto',
                background: 'var(--color-bg-primary)'
            }}>
                {children}
            </div>
        </div>
    );
}
