'use client';

import { useParams, useRouter } from 'next/navigation';
import { usePages, useCreatePage } from '@/hooks/use-pages';
import { Plus, FileText, Sparkles, Layout, ListTodo, Book } from 'lucide-react';

export default function WorkspacePage() {
    const params = useParams();
    const router = useRouter();
    const workspaceId = params.workspaceId as string;
    const { data: pages } = usePages(workspaceId);
    const { mutate: createPage, isPending } = useCreatePage();

    const handleCreatePage = () => {
        createPage(
            { workspaceId },
            {
                onSuccess: (page) => {
                    router.push(`/workspace/${workspaceId}/page/${page.id}`);
                },
            }
        );
    };

    // If there are pages, redirect to the first one
    if (pages && pages.length > 0) {
        router.push(`/workspace/${workspaceId}/page/${pages[0].id}`);
        return null;
    }

    const templates = [
        {
            icon: FileText,
            title: 'Blank page',
            description: 'Start from scratch',
            color: 'var(--color-accent)'
        },
        {
            icon: ListTodo,
            title: 'To-do list',
            description: 'Track your tasks',
            color: 'var(--color-success)'
        },
        {
            icon: Book,
            title: 'Meeting notes',
            description: 'Capture discussions',
            color: 'var(--color-warning)'
        },
        {
            icon: Layout,
            title: 'Project wiki',
            description: 'Document everything',
            color: '#8b5cf6'
        }
    ];

    return (
        <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '40px',
            background: 'var(--gradient-subtle)'
        }}>
            <div className="animate-fadeInUp" style={{ maxWidth: '600px' }}>
                {/* Icon */}
                <div style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: 'var(--radius-2xl)',
                    background: 'var(--gradient-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 32px',
                    boxShadow: '0 8px 32px rgba(99, 102, 241, 0.25)'
                }}>
                    <Sparkles size={48} style={{ color: 'white' }} />
                </div>

                {/* Title */}
                <h2 style={{
                    fontSize: '32px',
                    fontWeight: 700,
                    marginBottom: '12px',
                    letterSpacing: '-0.02em'
                }}>
                    Welcome to your workspace
                </h2>
                <p style={{
                    color: 'var(--color-text-secondary)',
                    marginBottom: '40px',
                    fontSize: '16px',
                    lineHeight: 1.6,
                    maxWidth: '400px',
                    margin: '0 auto 40px'
                }}>
                    Create your first page to start writing, planning, and organizing your thoughts.
                </p>

                {/* Main CTA */}
                <button
                    className="btn btn-primary hover-glow"
                    onClick={handleCreatePage}
                    disabled={isPending}
                    style={{
                        padding: '14px 28px',
                        fontSize: '16px',
                        marginBottom: '48px'
                    }}
                >
                    {isPending ? (
                        <>
                            <div className="spinner spinner-sm" style={{ borderTopColor: 'white' }} />
                            Creating...
                        </>
                    ) : (
                        <>
                            <Plus size={20} />
                            Create your first page
                        </>
                    )}
                </button>

                {/* Templates section */}
                <div>
                    <p style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--color-text-tertiary)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        marginBottom: '20px'
                    }}>
                        Or start with a template
                    </p>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, 1fr)',
                        gap: '12px'
                    }}>
                        {templates.map((template, index) => (
                            <button
                                key={template.title}
                                className="card hover-lift animate-fadeInUp"
                                onClick={handleCreatePage}
                                disabled={isPending}
                                style={{
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    border: 'none',
                                    padding: '20px',
                                    animationDelay: `${200 + index * 50}ms`
                                }}
                            >
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: 'var(--radius-md)',
                                    backgroundColor: `${template.color}15`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '12px'
                                }}>
                                    <template.icon
                                        size={20}
                                        style={{ color: template.color }}
                                    />
                                </div>
                                <h3 style={{
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    marginBottom: '4px'
                                }}>
                                    {template.title}
                                </h3>
                                <p style={{
                                    fontSize: '12px',
                                    color: 'var(--color-text-tertiary)'
                                }}>
                                    {template.description}
                                </p>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
