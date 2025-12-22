'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCurrentUser } from '@/hooks/use-auth';
import {
    FileText, Users, History, MessageSquare, Zap, Shield,
    ArrowRight, Sparkles, Check, Star, Play
} from 'lucide-react';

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
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--gradient-subtle)'
            }}>
                <div className="spinner spinner-lg" />
            </div>
        );
    }

    const features = [
        {
            icon: <FileText size={28} />,
            title: 'Rich Text Editor',
            description: 'Write with a powerful block-based editor. Add headings, lists, code blocks, images, and more.',
            color: 'var(--color-accent)'
        },
        {
            icon: <Users size={28} />,
            title: 'Real-time Collaboration',
            description: 'See changes as they happen. Work together with your team in real-time with live cursors.',
            color: 'var(--color-success)'
        },
        {
            icon: <MessageSquare size={28} />,
            title: 'Comments & Discussions',
            description: 'Leave feedback on any block. Resolve threads when done and keep conversations organized.',
            color: 'var(--color-warning)'
        },
        {
            icon: <History size={28} />,
            title: 'Version History',
            description: 'Never lose your work. Browse through past versions and restore any previous state.',
            color: '#8b5cf6'
        },
        {
            icon: <Zap size={28} />,
            title: 'Fast & Responsive',
            description: 'Built with performance in mind. Instant loading, smooth animations, works everywhere.',
            color: '#06b6d4'
        },
        {
            icon: <Shield size={28} />,
            title: 'Secure & Private',
            description: 'Your data is protected with industry-standard security. Control who has access.',
            color: '#ec4899'
        }
    ];

    const benefits = [
        'Free forever for personal use',
        'No credit card required',
        'Unlimited pages & workspaces',
        'Real-time collaboration'
    ];

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: 'var(--color-bg-primary)',
            overflowX: 'hidden'
        }}>
            {/* Header */}
            <header style={{
                position: 'sticky',
                top: 0,
                zIndex: 50,
                borderBottom: '1px solid var(--color-border)',
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(var(--blur-md))',
                WebkitBackdropFilter: 'blur(var(--blur-md))'
            }}>
                <div style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    padding: '14px 32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <Link
                        href="/"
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
                            width: '40px',
                            height: '40px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--gradient-accent)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.2)'
                        }}>
                            <FileText size={22} style={{ color: 'white' }} />
                        </div>
                        <span style={{ fontSize: '20px', fontWeight: 700 }}>Notion Lite</span>
                    </Link>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <button
                            className="btn btn-ghost"
                            onClick={() => router.push('/login')}
                            style={{ fontWeight: 500 }}
                        >
                            Log in
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={() => router.push('/register')}
                        >
                            Get Started Free
                            <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section style={{
                padding: '100px 32px 120px',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Background decorations */}
                <div style={{
                    position: 'absolute',
                    top: '10%',
                    left: '5%',
                    width: '500px',
                    height: '500px',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
                    borderRadius: '50%',
                    filter: 'blur(40px)',
                    pointerEvents: 'none'
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '0',
                    right: '10%',
                    width: '400px',
                    height: '400px',
                    background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)',
                    borderRadius: '50%',
                    filter: 'blur(40px)',
                    pointerEvents: 'none'
                }} />

                <div style={{
                    maxWidth: '900px',
                    margin: '0 auto',
                    position: 'relative',
                    zIndex: 1
                }}>
                    {/* Badge */}
                    <div
                        className="animate-fadeInDown"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 16px',
                            backgroundColor: 'var(--color-accent-bg)',
                            borderRadius: 'var(--radius-full)',
                            marginBottom: '28px',
                            border: '1px solid rgba(99, 102, 241, 0.2)'
                        }}
                    >
                        <Sparkles size={16} style={{ color: 'var(--color-accent)' }} />
                        <span style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: 'var(--color-accent)'
                        }}>
                            Open Source & Free Forever
                        </span>
                    </div>

                    {/* Main headline */}
                    <h1
                        className="animate-fadeInUp"
                        style={{
                            fontSize: 'clamp(40px, 6vw, 64px)',
                            fontWeight: 800,
                            lineHeight: 1.1,
                            marginBottom: '24px',
                            letterSpacing: '-0.03em'
                        }}
                    >
                        Write, Plan, and{' '}
                        <span className="gradient-text">Collaborate</span>
                        <br />All in One Place
                    </h1>

                    <p
                        className="animate-fadeInUp"
                        style={{
                            fontSize: '20px',
                            color: 'var(--color-text-secondary)',
                            maxWidth: '600px',
                            margin: '0 auto 40px',
                            lineHeight: 1.6,
                            animationDelay: '50ms'
                        }}
                    >
                        A beautiful, real-time collaborative workspace that brings your team&apos;s thoughts together.
                        Like Notion, but open and simple.
                    </p>

                    {/* CTA buttons */}
                    <div
                        className="animate-fadeInUp"
                        style={{
                            display: 'flex',
                            gap: '16px',
                            justifyContent: 'center',
                            marginBottom: '40px',
                            flexWrap: 'wrap',
                            animationDelay: '100ms'
                        }}
                    >
                        <button
                            className="btn btn-primary hover-glow"
                            style={{
                                padding: '16px 32px',
                                fontSize: '16px',
                                fontWeight: 600
                            }}
                            onClick={() => router.push('/register')}
                        >
                            Get Started — It&apos;s Free
                            <ArrowRight size={18} />
                        </button>
                        <button
                            className="btn btn-secondary"
                            style={{
                                padding: '16px 32px',
                                fontSize: '16px',
                                fontWeight: 500
                            }}
                        >
                            <Play size={18} />
                            Watch Demo
                        </button>
                    </div>

                    {/* Benefits list */}
                    <div
                        className="animate-fadeInUp"
                        style={{
                            display: 'flex',
                            justifyContent: 'center',
                            gap: '24px',
                            flexWrap: 'wrap',
                            animationDelay: '150ms'
                        }}
                    >
                        {benefits.map((benefit) => (
                            <div
                                key={benefit}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    fontSize: '14px',
                                    color: 'var(--color-text-secondary)'
                                }}
                            >
                                <Check size={16} style={{ color: 'var(--color-success)' }} />
                                {benefit}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{
                padding: '100px 32px',
                backgroundColor: 'var(--color-bg-secondary)'
            }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '64px' }}>
                        <span className="badge badge-accent" style={{ marginBottom: '16px' }}>
                            <Star size={14} />
                            Features
                        </span>
                        <h2 style={{
                            fontSize: '40px',
                            fontWeight: 700,
                            marginBottom: '16px',
                            letterSpacing: '-0.02em'
                        }}>
                            Everything you need to stay organized
                        </h2>
                        <p style={{
                            fontSize: '18px',
                            color: 'var(--color-text-secondary)',
                            maxWidth: '600px',
                            margin: '0 auto'
                        }}>
                            Powerful tools that work together seamlessly to help you and your team achieve more
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                        gap: '24px'
                    }}>
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="card hover-lift animate-fadeInUp"
                                style={{
                                    padding: '32px',
                                    animationDelay: `${index * 50}ms`
                                }}
                            >
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: 'var(--radius-lg)',
                                    backgroundColor: `${feature.color}15`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '20px'
                                }}>
                                    <span style={{ color: feature.color }}>
                                        {feature.icon}
                                    </span>
                                </div>
                                <h3 style={{
                                    fontSize: '20px',
                                    fontWeight: 600,
                                    marginBottom: '10px'
                                }}>
                                    {feature.title}
                                </h3>
                                <p style={{
                                    color: 'var(--color-text-secondary)',
                                    fontSize: '15px',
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
            <section style={{
                padding: '120px 32px',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Background decoration */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '600px',
                    height: '600px',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.06) 0%, transparent 70%)',
                    borderRadius: '50%',
                    pointerEvents: 'none'
                }} />

                <div style={{
                    maxWidth: '700px',
                    margin: '0 auto',
                    position: 'relative',
                    zIndex: 1
                }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: 'var(--radius-2xl)',
                        background: 'var(--gradient-accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 32px',
                        boxShadow: '0 8px 32px rgba(99, 102, 241, 0.3)'
                    }}>
                        <Sparkles size={36} style={{ color: 'white' }} />
                    </div>
                    <h2 style={{
                        fontSize: '44px',
                        fontWeight: 700,
                        marginBottom: '16px',
                        letterSpacing: '-0.02em'
                    }}>
                        Ready to get started?
                    </h2>
                    <p style={{
                        fontSize: '18px',
                        color: 'var(--color-text-secondary)',
                        marginBottom: '36px',
                        lineHeight: 1.6
                    }}>
                        Join thousands of teams who use Notion Lite to organize their work and collaborate effectively.
                    </p>
                    <button
                        className="btn btn-primary hover-glow"
                        style={{
                            padding: '18px 48px',
                            fontSize: '17px',
                            fontWeight: 600
                        }}
                        onClick={() => router.push('/register')}
                    >
                        Start for Free
                        <ArrowRight size={20} />
                    </button>
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                padding: '48px 32px',
                borderTop: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-secondary)'
            }}>
                <div style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '24px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--gradient-accent)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FileText size={18} style={{ color: 'white' }} />
                        </div>
                        <span style={{ fontWeight: 600 }}>Notion Lite</span>
                    </div>
                    <p style={{
                        color: 'var(--color-text-tertiary)',
                        fontSize: '14px'
                    }}>
                        © 2024 Notion Lite. Built with ❤️ for collaboration.
                    </p>
                    <div style={{ display: 'flex', gap: '24px' }}>
                        <a
                            href="#"
                            style={{
                                color: 'var(--color-text-secondary)',
                                textDecoration: 'none',
                                fontSize: '14px'
                            }}
                        >
                            Privacy
                        </a>
                        <a
                            href="#"
                            style={{
                                color: 'var(--color-text-secondary)',
                                textDecoration: 'none',
                                fontSize: '14px'
                            }}
                        >
                            Terms
                        </a>
                        <a
                            href="#"
                            style={{
                                color: 'var(--color-text-secondary)',
                                textDecoration: 'none',
                                fontSize: '14px'
                            }}
                        >
                            GitHub
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
