'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Highlight from '@tiptap/extension-highlight';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Image from '@tiptap/extension-image';
import NextImage from 'next/image';

import { usePage, useUpdatePage } from '@/hooks/use-pages';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { useEditorStore } from '@/stores/editor-store';
import { useRealtime } from '@/hooks/use-realtime';
import { Block } from '@/types';
import {
    MoreHorizontal, Share, MessageSquare, History
} from 'lucide-react';

// Emoji picker data (simplified)
const emojis = ['📄', '📝', '📚', '💡', '🎯', '🚀', '⭐', '💻', '📊', '🎨', '🔧', '📅', '✅', '❌', '⚡', '🔥'];

export default function PageEditor() {
    const params = useParams();
    const pageId = params.pageId as string;

    const { data: page, isLoading } = usePage(pageId);
    const { mutate: updatePage } = useUpdatePage();
    const { setCurrentPage } = useWorkspaceStore();
    const { showComments, toggleComments, showVersionHistory, toggleVersionHistory, onlineUsers } = useEditorStore();

    // Local title state for user input (empty = use page.title)
    const [localTitle, setLocalTitle] = useState<string | null>(null);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    // Derive the displayed title: use local edits if any, otherwise page data
    const displayTitle = localTitle !== null ? localTitle : (page?.title || 'Untitled');

    // Real-time collaboration
    useRealtime(pageId);

    // TipTap editor
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [1, 2, 3],
                },
            }),
            Placeholder.configure({
                placeholder: 'Start writing, or press "/" for commands...',
            }),
            Highlight,
            TaskList,
            TaskItem.configure({
                nested: true,
            }),
            Link.configure({
                openOnClick: false,
            }),
            Underline,
            Image,
        ],
        content: '',
        editorProps: {
            attributes: {
                class: 'tiptap',
            },
        },
    });

    // Track previous page to avoid redundant operations
    const prevPageRef = useRef<typeof page>(null);

    // Load page content into editor when page data changes
    useEffect(() => {
        if (page && page !== prevPageRef.current) {
            prevPageRef.current = page;

            // Reset local title when page changes (so we show the new page's title)
            setLocalTitle(null);
            setCurrentPage(page);

            // Load blocks into editor (simplified - in real app you'd parse blocks)
            if (page.blocks && page.blocks.length > 0) {
                const content = page.blocks.map((block: Block) => {
                    if (block.type === 'paragraph') {
                        return `<p>${(block.content as { text?: string })?.text || ''}</p>`;
                    }
                    if (block.type === 'heading1') {
                        return `<h1>${(block.content as { text?: string })?.text || ''}</h1>`;
                    }
                    if (block.type === 'heading2') {
                        return `<h2>${(block.content as { text?: string })?.text || ''}</h2>`;
                    }
                    return `<p>${JSON.stringify(block.content)}</p>`;
                }).join('');

                editor?.commands.setContent(content);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, editor]);

    // Debounced title update
    const handleTitleChange = useCallback(
        (newTitle: string) => {
            setLocalTitle(newTitle);
            // Debounce the API call
            const timeoutId = setTimeout(() => {
                updatePage({ id: pageId, title: newTitle });
            }, 500);
            return () => clearTimeout(timeoutId);
        },
        [pageId, updatePage]
    );

    const handleIconChange = (emoji: string) => {
        updatePage({ id: pageId, icon: emoji });
        setShowEmojiPicker(false);
    };

    if (isLoading) {
        return (
            <div style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Page Header */}
            <header style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 16px',
                borderBottom: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-primary)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '14px', color: 'var(--color-text-tertiary)' }}>
                        {page?.icon || '📄'} {displayTitle}
                    </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Presence avatars */}
                    {onlineUsers.length > 0 && (
                        <div className="presence-avatars">
                            {onlineUsers.slice(0, 4).map((user) => (
                                <div
                                    key={user.id}
                                    className="avatar avatar-sm"
                                    title={user.name}
                                >
                                    {user.avatarUrl ? (
                                        <NextImage src={user.avatarUrl} alt={user.name} width={24} height={24} style={{ borderRadius: '50%' }} />
                                    ) : (
                                        user.name.charAt(0).toUpperCase()
                                    )}
                                </div>
                            ))}
                            {onlineUsers.length > 4 && (
                                <div className="avatar avatar-sm">
                                    +{onlineUsers.length - 4}
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        className={`btn btn-ghost ${showComments ? 'active' : ''}`}
                        style={{ padding: '6px' }}
                        onClick={toggleComments}
                        title="Comments"
                    >
                        <MessageSquare size={16} />
                    </button>

                    <button
                        className={`btn btn-ghost ${showVersionHistory ? 'active' : ''}`}
                        style={{ padding: '6px' }}
                        onClick={toggleVersionHistory}
                        title="Version History"
                    >
                        <History size={16} />
                    </button>

                    <button
                        className="btn btn-ghost"
                        style={{ padding: '6px' }}
                        title="Share"
                    >
                        <Share size={16} />
                    </button>

                    <button
                        className="btn btn-ghost"
                        style={{ padding: '6px' }}
                    >
                        <MoreHorizontal size={16} />
                    </button>
                </div>
            </header>

            {/* Page Content */}
            <div style={{ flex: 1, overflow: 'auto' }}>
                <div className="page-container">
                    {/* Icon and Title */}
                    <div style={{ marginBottom: '24px' }}>
                        {/* Icon */}
                        <div style={{ position: 'relative', marginBottom: '12px' }}>
                            <button
                                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                style={{
                                    fontSize: '72px',
                                    lineHeight: 1,
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '0',
                                    transition: 'transform var(--transition-fast)'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            >
                                {page?.icon || '📄'}
                            </button>

                            {/* Emoji picker dropdown */}
                            {showEmojiPicker && (
                                <div style={{
                                    position: 'absolute',
                                    top: '100%',
                                    left: '0',
                                    marginTop: '8px',
                                    padding: '12px',
                                    backgroundColor: 'var(--color-bg-primary)',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: 'var(--radius-lg)',
                                    boxShadow: 'var(--shadow-lg)',
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(8, 1fr)',
                                    gap: '4px',
                                    zIndex: 100
                                }}>
                                    {emojis.map((emoji) => (
                                        <button
                                            key={emoji}
                                            onClick={() => handleIconChange(emoji)}
                                            style={{
                                                fontSize: '24px',
                                                padding: '8px',
                                                background: 'none',
                                                border: 'none',
                                                borderRadius: 'var(--radius-md)',
                                                cursor: 'pointer'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Title input */}
                        <input
                            type="text"
                            value={displayTitle}
                            onChange={(e) => handleTitleChange(e.target.value)}
                            placeholder="Untitled"
                            style={{
                                width: '100%',
                                fontSize: '40px',
                                fontWeight: 700,
                                border: 'none',
                                outline: 'none',
                                backgroundColor: 'transparent',
                                color: 'var(--color-text-primary)',
                                padding: '0',
                                lineHeight: 1.2
                            }}
                        />
                    </div>

                    {/* Editor */}
                    <EditorContent editor={editor} />
                </div>
            </div>

            {/* Comments Panel */}
            {showComments && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    right: 0,
                    bottom: 0,
                    width: '320px',
                    backgroundColor: 'var(--color-bg-primary)',
                    borderLeft: '1px solid var(--color-border)',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 50,
                    overflow: 'auto'
                }}>
                    <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border)' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <h3 style={{ fontWeight: 600 }}>Comments</h3>
                            <button
                                className="btn btn-ghost"
                                style={{ padding: '4px' }}
                                onClick={toggleComments}
                            >
                                ×
                            </button>
                        </div>
                    </div>
                    <div style={{
                        padding: '40px 16px',
                        textAlign: 'center',
                        color: 'var(--color-text-tertiary)'
                    }}>
                        <MessageSquare size={32} style={{ marginBottom: '8px', opacity: 0.5 }} />
                        <p>No comments yet</p>
                        <p style={{ fontSize: '13px' }}>Select text to add a comment</p>
                    </div>
                </div>
            )}

            {/* Version History Panel */}
            {showVersionHistory && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    right: 0,
                    bottom: 0,
                    width: '320px',
                    backgroundColor: 'var(--color-bg-primary)',
                    borderLeft: '1px solid var(--color-border)',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 50,
                    overflow: 'auto'
                }}>
                    <div style={{ padding: '16px', borderBottom: '1px solid var(--color-border)' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <h3 style={{ fontWeight: 600 }}>Version History</h3>
                            <button
                                className="btn btn-ghost"
                                style={{ padding: '4px' }}
                                onClick={toggleVersionHistory}
                            >
                                ×
                            </button>
                        </div>
                    </div>
                    <div style={{
                        padding: '40px 16px',
                        textAlign: 'center',
                        color: 'var(--color-text-tertiary)'
                    }}>
                        <History size={32} style={{ marginBottom: '8px', opacity: 0.5 }} />
                        <p>No versions yet</p>
                        <p style={{ fontSize: '13px' }}>Changes are saved automatically</p>
                    </div>
                </div>
            )}
        </div>
    );
}
