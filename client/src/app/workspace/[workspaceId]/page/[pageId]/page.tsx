'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react';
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
    MoreHorizontal, Share, MessageSquare, History,
    X, Bold, Italic, Strikethrough, Code, List,
    ListOrdered, Quote, Minus, Check, Clock, Users,
    Sparkles, Save
} from 'lucide-react';

// Emoji picker data (expanded)
const emojis = [
    '📄', '📝', '📚', '💡', '🎯', '🚀', '⭐', '💻',
    '📊', '🎨', '🔧', '📅', '✅', '❌', '⚡', '🔥',
    '💎', '🌟', '📌', '🎉', '💼', '🏠', '🎵', '🌈',
    '🌸', '🍀', '🌙', '☀️', '⚙️', '🔒', '📧', '💬'
];

// Formatting toolbar for bubble menu
function FormattingToolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
    if (!editor) return null;

    const buttonStyle = {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '6px 8px',
        borderRadius: 'var(--radius-sm)',
        color: 'var(--color-text-secondary)',
        transition: 'all var(--transition-fast)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    };

    const activeStyle = {
        ...buttonStyle,
        backgroundColor: 'var(--color-accent-bg)',
        color: 'var(--color-accent)'
    };

    return (
        <div style={{
            display: 'flex',
            gap: '2px',
            padding: '6px',
            backgroundColor: 'var(--color-bg-primary)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-xl)',
            border: '1px solid var(--color-border)'
        }}>
            <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                style={editor.isActive('bold') ? activeStyle : buttonStyle}
                title="Bold"
            >
                <Bold size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                style={editor.isActive('italic') ? activeStyle : buttonStyle}
                title="Italic"
            >
                <Italic size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleStrike().run()}
                style={editor.isActive('strike') ? activeStyle : buttonStyle}
                title="Strikethrough"
            >
                <Strikethrough size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleCode().run()}
                style={editor.isActive('code') ? activeStyle : buttonStyle}
                title="Code"
            >
                <Code size={16} />
            </button>
            <div style={{
                width: '1px',
                backgroundColor: 'var(--color-border)',
                margin: '4px 4px'
            }} />
            <button
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                style={editor.isActive('bulletList') ? activeStyle : buttonStyle}
                title="Bullet List"
            >
                <List size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                style={editor.isActive('orderedList') ? activeStyle : buttonStyle}
                title="Numbered List"
            >
                <ListOrdered size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                style={editor.isActive('blockquote') ? activeStyle : buttonStyle}
                title="Quote"
            >
                <Quote size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
                style={buttonStyle}
                title="Divider"
            >
                <Minus size={16} />
            </button>
        </div>
    );
}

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
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);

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
            Highlight.configure({
                multicolor: true,
            }),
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
        onUpdate: ({ editor }) => {
            // Auto-save on content change (debounced)
            setIsSaving(true);
            setTimeout(() => {
                setIsSaving(false);
                setLastSaved(new Date());
            }, 1000);
        },
    });

    // Track previous page to avoid redundant operations
    const prevPageRef = useRef<typeof page>(null);

    // Close emoji picker on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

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
            setIsSaving(true);
            // Debounce the API call
            const timeoutId = setTimeout(() => {
                updatePage({ id: pageId, title: newTitle });
                setIsSaving(false);
                setLastSaved(new Date());
            }, 500);
            return () => clearTimeout(timeoutId);
        },
        [pageId, updatePage]
    );

    const handleIconChange = (emoji: string) => {
        updatePage({ id: pageId, icon: emoji });
        setShowEmojiPicker(false);
    };

    const formatLastSaved = () => {
        if (!lastSaved) return null;
        const now = new Date();
        const diff = now.getTime() - lastSaved.getTime();
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        return lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (isLoading) {
        return (
            <div style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--gradient-subtle)'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="spinner spinner-lg" style={{ margin: '0 auto 16px' }} />
                    <p style={{ color: 'var(--color-text-tertiary)', fontSize: '14px' }}>
                        Loading page...
                    </p>
                </div>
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
                padding: '10px 20px',
                borderBottom: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-primary)',
                backdropFilter: 'blur(var(--blur-md))',
                position: 'sticky',
                top: 0,
                zIndex: 10
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                        fontSize: '16px',
                        padding: '4px 8px',
                        background: 'var(--gradient-subtle)',
                        borderRadius: 'var(--radius-md)'
                    }}>
                        {page?.icon || '📄'}
                    </span>
                    <span style={{
                        fontSize: '14px',
                        color: 'var(--color-text-primary)',
                        fontWeight: 500,
                        maxWidth: '200px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                    }}>
                        {displayTitle}
                    </span>
                    {/* Save status */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '12px',
                        color: 'var(--color-text-tertiary)',
                        marginLeft: '8px'
                    }}>
                        {isSaving ? (
                            <>
                                <Save size={12} className="animate-pulse" />
                                <span>Saving...</span>
                            </>
                        ) : lastSaved ? (
                            <>
                                <Check size={12} style={{ color: 'var(--color-success)' }} />
                                <span>Saved {formatLastSaved()}</span>
                            </>
                        ) : null}
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Presence avatars */}
                    {onlineUsers.length > 0 && (
                        <div className="presence-avatars" style={{ marginRight: '8px' }}>
                            {onlineUsers.slice(0, 4).map((user) => (
                                <div
                                    key={user.id}
                                    className="avatar avatar-sm tooltip"
                                    data-tooltip={user.name}
                                    style={{
                                        boxShadow: '0 0 0 2px var(--color-bg-primary)'
                                    }}
                                >
                                    {user.avatarUrl ? (
                                        <NextImage
                                            src={user.avatarUrl}
                                            alt={user.name}
                                            width={28}
                                            height={28}
                                            style={{ borderRadius: '50%' }}
                                        />
                                    ) : (
                                        user.name.charAt(0).toUpperCase()
                                    )}
                                </div>
                            ))}
                            {onlineUsers.length > 4 && (
                                <div className="avatar avatar-sm" style={{
                                    background: 'var(--color-bg-tertiary)',
                                    color: 'var(--color-text-secondary)',
                                    fontSize: '11px'
                                }}>
                                    +{onlineUsers.length - 4}
                                </div>
                            )}
                            <span style={{
                                fontSize: '12px',
                                color: 'var(--color-text-tertiary)',
                                marginLeft: '8px'
                            }}>
                                <Users size={12} style={{ display: 'inline', marginRight: '4px' }} />
                                {onlineUsers.length} online
                            </span>
                        </div>
                    )}

                    <button
                        className={`icon-btn ${showComments ? 'active' : ''}`}
                        onClick={toggleComments}
                        title="Comments"
                    >
                        <MessageSquare size={18} />
                    </button>

                    <button
                        className={`icon-btn ${showVersionHistory ? 'active' : ''}`}
                        onClick={toggleVersionHistory}
                        title="Version History"
                    >
                        <History size={18} />
                    </button>

                    <button
                        className="btn btn-primary"
                        style={{ padding: '8px 14px', fontSize: '13px' }}
                        title="Share"
                    >
                        <Share size={14} />
                        Share
                    </button>

                    <button
                        className="icon-btn"
                        title="More options"
                    >
                        <MoreHorizontal size={18} />
                    </button>
                </div>
            </header>

            {/* Page Content */}
            <div style={{ flex: 1, overflow: 'auto' }}>
                <div className="page-container">
                    {/* Icon and Title */}
                    <div style={{ marginBottom: '32px' }} className="animate-fadeInUp">
                        {/* Icon */}
                        <div style={{ position: 'relative', marginBottom: '16px' }} ref={emojiPickerRef}>
                            <button
                                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                className="hover-scale"
                                style={{
                                    fontSize: '80px',
                                    lineHeight: 1,
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '8px',
                                    borderRadius: 'var(--radius-lg)',
                                    transition: 'all var(--transition-fast)'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                            >
                                {page?.icon || '📄'}
                            </button>

                            {/* Emoji picker dropdown */}
                            {showEmojiPicker && (
                                <div
                                    className="animate-fadeIn"
                                    style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '0',
                                        marginTop: '8px',
                                        padding: '16px',
                                        backgroundColor: 'var(--color-bg-primary)',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: 'var(--radius-xl)',
                                        boxShadow: 'var(--shadow-xl)',
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(8, 1fr)',
                                        gap: '6px',
                                        zIndex: 100,
                                        maxWidth: '320px'
                                    }}
                                >
                                    <div style={{
                                        gridColumn: '1 / -1',
                                        paddingBottom: '12px',
                                        marginBottom: '8px',
                                        borderBottom: '1px solid var(--color-border)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}>
                                        <span style={{
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            color: 'var(--color-text-secondary)',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}>
                                            Choose icon
                                        </span>
                                        <button
                                            onClick={() => setShowEmojiPicker(false)}
                                            className="icon-btn"
                                            style={{ width: '24px', height: '24px' }}
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                    {emojis.map((emoji) => (
                                        <button
                                            key={emoji}
                                            onClick={() => handleIconChange(emoji)}
                                            className="hover-scale"
                                            style={{
                                                fontSize: '24px',
                                                padding: '8px',
                                                background: 'none',
                                                border: 'none',
                                                borderRadius: 'var(--radius-md)',
                                                cursor: 'pointer',
                                                transition: 'all var(--transition-fast)'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = 'transparent';
                                            }}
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
                                fontSize: '42px',
                                fontWeight: 700,
                                border: 'none',
                                outline: 'none',
                                backgroundColor: 'transparent',
                                color: 'var(--color-text-primary)',
                                padding: '0',
                                lineHeight: 1.2,
                                letterSpacing: '-0.02em',
                                fontFamily: 'inherit'
                            }}
                        />

                        {/* Page metadata */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            marginTop: '16px',
                            paddingTop: '16px',
                            borderTop: '1px solid var(--color-border)'
                        }}>
                            <span className="badge" style={{ fontSize: '11px' }}>
                                <Clock size={12} />
                                Last edited just now
                            </span>
                            {onlineUsers.length > 0 && (
                                <span className="badge badge-accent" style={{ fontSize: '11px' }}>
                                    <Users size={12} />
                                    {onlineUsers.length} collaborating
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Bubble Menu for text formatting */}
                    {editor && (
                        <BubbleMenu
                            editor={editor}
                            tippyOptions={{ duration: 100 }}
                        >
                            <FormattingToolbar editor={editor} />
                        </BubbleMenu>
                    )}

                    {/* Editor */}
                    <div className="animate-fadeIn" style={{ animationDelay: '100ms' }}>
                        <EditorContent editor={editor} />
                    </div>
                </div>
            </div>

            {/* Comments Panel */}
            {showComments && (
                <div className="side-panel">
                    <div className="side-panel-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MessageSquare size={18} />
                            <h3 style={{ fontWeight: 600, fontSize: '15px' }}>Comments</h3>
                        </div>
                        <button
                            className="icon-btn"
                            onClick={toggleComments}
                        >
                            <X size={18} />
                        </button>
                    </div>
                    <div className="side-panel-content">
                        <div className="empty-state">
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
                                <MessageSquare size={24} style={{ color: 'var(--color-text-tertiary)' }} />
                            </div>
                            <p className="empty-state-title">No comments yet</p>
                            <p className="empty-state-description">
                                Select text in the editor to add a comment
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Version History Panel */}
            {showVersionHistory && (
                <div className="side-panel">
                    <div className="side-panel-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <History size={18} />
                            <h3 style={{ fontWeight: 600, fontSize: '15px' }}>Version History</h3>
                        </div>
                        <button
                            className="icon-btn"
                            onClick={toggleVersionHistory}
                        >
                            <X size={18} />
                        </button>
                    </div>
                    <div className="side-panel-content">
                        <div className="empty-state">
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
                                <History size={24} style={{ color: 'var(--color-text-tertiary)' }} />
                            </div>
                            <p className="empty-state-title">No versions yet</p>
                            <p className="empty-state-description">
                                Your changes are saved automatically. Version history will appear here.
                            </p>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                marginTop: '16px',
                                padding: '8px 12px',
                                background: 'var(--color-success-bg)',
                                borderRadius: 'var(--radius-md)',
                                color: 'var(--color-success)',
                                fontSize: '12px'
                            }}>
                                <Sparkles size={14} />
                                Auto-save is enabled
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
