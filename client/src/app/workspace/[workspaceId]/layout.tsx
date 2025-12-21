'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useCurrentUser, useLogout } from '@/hooks/use-auth';
import { useWorkspace } from '@/hooks/use-workspaces';
import { usePages, useCreatePage } from '@/hooks/use-pages';
import { useWorkspaceStore, Page } from '@/stores/workspace-store';
import {
    Plus, ChevronDown, ChevronRight, Settings,
    Search, LogOut, File
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';


interface PageTreeProps {
    page: Page;
    level?: number;
    currentPageId?: string;
}

function PageTreeItem({ page, level = 0, currentPageId }: PageTreeProps) {
    const router = useRouter();
    const params = useParams();
    const [expanded, setExpanded] = useState(true);
    const hasChildren = page.children && page.children.length > 0;
    const isActive = currentPageId === page.id;

    return (
        <div>
            <div
                className={`page-tree-item ${isActive ? 'active' : ''}`}
                style={{ paddingLeft: `${12 + level * 16}px` }}
                onClick={() => router.push(`/workspace/${params.workspaceId}/page/${page.id}`)}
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
                            padding: '2px'
                        }}
                    >
                        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                ) : (
                    <div style={{ width: '18px' }} />
                )}
                <span className="icon">{page.icon || '📄'}</span>
                <span className="title">{page.title || 'Untitled'}</span>
            </div>
            {hasChildren && expanded && (
                <div>
                    {page.children?.map((child: Page) => (
                        <PageTreeItem
                            key={child.id}
                            page={child}
                            level={level + 1}
                            currentPageId={currentPageId}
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
    const { mutate: logout } = useLogout();
    const { sidebarOpen, currentPage } = useWorkspaceStore();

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
