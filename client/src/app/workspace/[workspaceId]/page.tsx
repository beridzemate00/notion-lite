'use client';

import { useParams, useRouter } from 'next/navigation';
import { usePages, useCreatePage } from '@/hooks/use-pages';
import { Plus, FileText } from 'lucide-react';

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

    return (
        <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '40px'
        }}>
            <div>
                <FileText
                    size={64}
                    style={{
                        color: 'var(--color-text-tertiary)',
                        marginBottom: '24px',
                        opacity: 0.5
                    }}
                />
                <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '8px' }}>
                    Welcome to your workspace
                </h2>
                <p style={{
                    color: 'var(--color-text-secondary)',
                    marginBottom: '24px',
                    maxWidth: '400px'
                }}>
                    Create your first page to start writing, planning, and organizing your thoughts.
                </p>
                <button
                    className="btn btn-primary"
                    onClick={handleCreatePage}
                    disabled={isPending}
                >
                    <Plus size={18} />
                    {isPending ? 'Creating...' : 'Create your first page'}
                </button>
            </div>
        </div>
    );
}
