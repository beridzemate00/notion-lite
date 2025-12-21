'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/hooks/use-auth';
import { FileText, Users, History, MessageSquare, Zap, Shield } from 'lucide-react';

export default function Home() {
    const router = useRouter();
    const { data: user, isLoading } = useCurrentUser();

    useEffect(() => {
        if (!isLoading && user) {
            router.push('/dashboard');
        }
    }, [user, isLoading, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="min-h-screen" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
            {/* Header */}
            <header style={{
                borderBottom: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-primary)'
            }}>
                <div className="page-container" style={{ padding: '16px 96px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FileText size={28} style={{ color: 'var(--color-accent)' }} />
                            <span style={{ fontSize: '20px', fontWeight: 600 }}>Notion Lite</span>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                className="btn btn-ghost"
                                onClick={() => router.push('/login')}
                            >
                                Log in
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={() => router.push('/register')}
                            >
                                Get Started Free
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section style={{ padding: '80px 0', textAlign: 'center' }}>
                <div className="page-container" style={{ padding: '0 96px' }}>
                    <h1 style={{
                        fontSize: '56px',
                        fontWeight: 700,
                        lineHeight: 1.1,
                        marginBottom: '24px',
                        background: 'linear-gradient(135deg, var(--color-text-primary) 0%, var(--color-accent) 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>
                        Write, Plan, and Collaborate.<br />All in One Place.
                    </h1>
                    <p style={{
                        fontSize: '20px',
                        color: 'var(--color-text-secondary)',
                        maxWidth: '600px',
                        margin: '0 auto 40px'
                    }}>
                        A beautiful, real-time collaborative workspace that brings your team&apos;s thoughts together.
                        Like Notion, but open and simple.
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                        <button
                            className="btn btn-primary"
                            style={{ padding: '14px 32px', fontSize: '16px' }}
                            onClick={() => router.push('/register')}
                        >
                            Get Started — It&apos;s Free
                        </button>
                        <button
                            className="btn btn-secondary"
                            style={{ padding: '14px 32px', fontSize: '16px' }}
                        >
                            Watch Demo
                        </button>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{ padding: '80px 0', backgroundColor: 'var(--color-bg-secondary)' }}>
                <div className="page-container" style={{ padding: '0 96px' }}>
                    <h2 style={{
                        fontSize: '36px',
                        fontWeight: 600,
                        textAlign: 'center',
                        marginBottom: '60px'
                    }}>
                        Everything you need to stay organized
                    </h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '32px'
                    }}>
                        {[
                            {
                                icon: <FileText size={32} />,
                                title: 'Rich Text Editor',
                                description: 'Write with a powerful block-based editor. Add headings, lists, code blocks, images, and more.'
                            },
                            {
                                icon: <Users size={32} />,
                                title: 'Real-time Collaboration',
                                description: 'See changes as they happen. Work together with your team in real-time with live cursors.'
                            },
                            {
                                icon: <MessageSquare size={32} />,
                                title: 'Comments & Discussions',
                                description: 'Leave feedback on any block. Resolve threads when done and keep conversations organized.'
                            },
                            {
                                icon: <History size={32} />,
                                title: 'Version History',
                                description: 'Never lose your work. Browse through past versions and restore any previous state.'
                            },
                            {
                                icon: <Zap size={32} />,
                                title: 'Fast & Responsive',
                                description: 'Built with performance in mind. Instant loading, smooth animations, works everywhere.'
                            },
                            {
                                icon: <Shield size={32} />,
                                title: 'Secure & Private',
                                description: 'Your data is protected with industry-standard security. Control who has access.'
                            }
                        ].map((feature, index) => (
                            <div
                                key={index}
                                className="card"
                                style={{
                                    padding: '32px',
                                    borderRadius: 'var(--radius-xl)',
                                    transition: 'transform var(--transition-base), box-shadow var(--transition-base)',
                                    cursor: 'default'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                                }}
                            >
                                <div style={{
                                    color: 'var(--color-accent)',
                                    marginBottom: '16px'
                                }}>
                                    {feature.icon}
                                </div>
                                <h3 style={{
                                    fontSize: '18px',
                                    fontWeight: 600,
                                    marginBottom: '8px'
                                }}>
                                    {feature.title}
                                </h3>
                                <p style={{
                                    color: 'var(--color-text-secondary)',
                                    fontSize: '14px',
                                    lineHeight: 1.6
                                }}>
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{ padding: '100px 0', textAlign: 'center' }}>
                <div className="page-container" style={{ padding: '0 96px' }}>
                    <h2 style={{
                        fontSize: '40px',
                        fontWeight: 600,
                        marginBottom: '20px'
                    }}>
                        Ready to get started?
                    </h2>
                    <p style={{
                        fontSize: '18px',
                        color: 'var(--color-text-secondary)',
                        marginBottom: '32px'
                    }}>
                        Join thousands of teams who use Notion Lite to organize their work.
                    </p>
                    <button
                        className="btn btn-primary"
                        style={{ padding: '16px 40px', fontSize: '16px' }}
                        onClick={() => router.push('/register')}
                    >
                        Start for Free
                    </button>
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                padding: '40px 0',
                borderTop: '1px solid var(--color-border)',
                textAlign: 'center',
                color: 'var(--color-text-tertiary)',
                fontSize: '14px'
            }}>
                <p>© 2024 Notion Lite. Built with ❤️ for collaboration.</p>
            </footer>
        </div>
    );
}
