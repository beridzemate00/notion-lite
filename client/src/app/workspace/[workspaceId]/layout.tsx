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
    Edit3, Copy, FolderPlus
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
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    return (
        <div
            ref={menuRef}
            style={{
                position: 'fixed',
                top: y,
                left: x,
                backgroundColor: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 1000,
                minWidth: '180px',
                padding: '4px 0',
            }}
        >
            <button
                className="context-menu-item"
                onClick={() => { onRename(); onClose(); }}
            >
                <Edit3 size={14} />
                <span>Rename</span>
            </button>
            <button
                className="context-menu-item"
                onClick={() => { onCreateSubpage(); onClose(); }}
            >
                <FolderPlus size={14} />
                <span>Create subpage</span>
            </button>
            <button
                className="context-menu-item"
                onClick={() => { onDuplicate(); onClose(); }}
            >
                <Copy size={14} />
                <span>Duplicate</span>
            </button>
            <div style={{ borderTop: '1px solid var(--color-border)', margin: '4px 0' }} />
            <button
                className="context-menu-item danger"
                onClick={() => { onDelete(); onClose(); }}
            >
                <Trash2 size={14} />
                <span>Delete</span>
            </button>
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
        <div>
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
                            padding: '2px',
                            color: 'inherit'
                        }}
                    >
                        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                ) : (
                    <div style={{ width: '18px' }} />
                )}
                <span className="icon">{page.icon || '📄'}</span>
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
                            padding: '2px 4px',
                            fontSize: '13px',
                            border: '1px solid var(--color-accent)',
                            borderRadius: 'var(--radius-sm)',
                            outline: 'none',
                            backgroundColor: 'var(--color-bg-primary)',
                            color: 'var(--color-text-primary)'
                        }}
                    />
                ) : (
                    <span className="title">{page.title || 'Untitled'}</span>
                )}
                <button
                    className="page-tree-actions"
                    onClick={(e) => {
                        e.stopPropagation();
                        onContextMenu(e, page);
                    }}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '2px',
                        opacity: 0,
                        transition: 'opacity 0.15s',
                        color: 'var(--color-text-tertiary)'
                    }}
                >
                    <MoreHorizontal size={14} />
                </button>
            </div>
            {hasChildren && expanded && (
                <div>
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
    const { mutate: createPage } = useCreatePage();
    const { mutate: deletePage } = useDeletePage();
    const { mutate: logout } = useLogout();
    const { sidebarOpen, currentPage } = useWorkspaceStore();

    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; page: Page } | null>(null);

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

    const handleDeletePage = (pageId: string) => {
        if (confirm('Are you sure you want to delete this page?')) {
            deletePage(pageId, {
                onSuccess: () => {
                    if (currentPage?.id === pageId) {
                        router.push(`/workspace/${workspaceId}`);
                    }
                },
            });
        }
    };

    const handleDuplicate = () => {
        // TODO: Implement duplicate using useDuplicatePage hook
        alert('Duplicate feature coming soon!');
    };

    if (userLoading) {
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
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            {/* Context Menu */}
            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    page={contextMenu.page}
                    onClose={() => setContextMenu(null)}
                    onRename={() => {
                        // Double-click on the page title to rename inline
                        alert('Double-click on the page title in the sidebar to rename');
                    }}
                    onDelete={() => handleDeletePage(contextMenu.page.id)}
                    onCreateSubpage={() => handleCreateSubpage(contextMenu.page.id)}
                    onDuplicate={handleDuplicate}
                />
            )}

            {/* Sidebar */}
            {sidebarOpen && (
                <div className="sidebar">
                    {/* Workspace header */}
                    <div className="sidebar-header">
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <Link
                                href="/dashboard"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    textDecoration: 'none',
                                    color: 'inherit'
                                }}
                            >
                                <span style={{ fontSize: '18px' }}>{workspace?.icon || '📁'}</span>
                                <span style={{
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    maxWidth: '150px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {workspace?.name}
                                </span>
                            </Link>
                            <button
                                className="btn btn-ghost"
                                style={{ padding: '4px' }}
                                onClick={() => {/* settings */ }}
                            >
                                <Settings size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Search */}
                    <div style={{ padding: '8px 8px 0' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 12px',
                            backgroundColor: 'var(--color-bg-tertiary)',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer'
                        }}>
                            <Search size={14} style={{ color: 'var(--color-text-tertiary)' }} />
                            <span style={{
                                color: 'var(--color-text-tertiary)',
                                fontSize: '13px'
                            }}>
                                Search
                            </span>
                        </div>
                    </div>

                    {/* Pages */}
                    <div className="sidebar-content">
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '12px 12px 8px',
                            fontSize: '12px',
                            fontWeight: 500,
                            color: 'var(--color-text-tertiary)',
                            textTransform: 'uppercase'
                        }}>
                            Pages
                            <button
                                className="btn btn-ghost"
                                style={{ padding: '2px' }}
                                onClick={handleNewPage}
                                title="New page"
                            >
                                <Plus size={14} />
                            </button>
                        </div>

                        {/* Page tree */}
                        {pages?.map((page) => (
                            <PageTreeItem
                                key={page.id}
                                page={page}
                                currentPageId={currentPage?.id}
                                workspaceId={workspaceId}
                                onContextMenu={handleContextMenu}
                            />
                        ))}

                        {(!pages || pages.length === 0) && (
                            <div style={{
                                padding: '24px 12px',
                                textAlign: 'center',
                                color: 'var(--color-text-tertiary)',
                                fontSize: '13px'
                            }}>
                                <File size={32} style={{ marginBottom: '8px', opacity: 0.5 }} />
                                <p>No pages yet</p>
                                <button
                                    className="btn btn-ghost"
                                    style={{ marginTop: '8px' }}
                                    onClick={handleNewPage}
                                >
                                    <Plus size={14} />
                                    Add a page
                                </button>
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
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div className="avatar avatar-sm">
                                    {user?.avatarUrl ? (
                                        <Image src={user.avatarUrl} alt={user.name} width={24} height={24} style={{ borderRadius: '50%' }} />
                                    ) : (
                                        user?.name?.charAt(0).toUpperCase()
                                    )}
                                </div>
                                <span style={{
                                    fontSize: '13px',
                                    maxWidth: '120px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {user?.name}
                                </span>
                            </div>
                            <button
                                className="btn btn-ghost"
                                style={{ padding: '4px' }}
                                onClick={() => logout()}
                            >
                                <LogOut size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main content */}
            <div style={{ flex: 1, overflow: 'auto' }}>
                {children}
            </div>
        </div>
    );
}
