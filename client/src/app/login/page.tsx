'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLogin } from '@/hooks/use-auth';
import { FileText, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();
    const { mutate: login, isPending, error } = useLogin();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        login(
            { email, password },
            {
                onSuccess: () => router.push('/dashboard'),
            }
        );
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, var(--color-bg-secondary) 0%, var(--color-bg-primary) 50%, var(--color-bg-secondary) 100%)',
            padding: '20px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background decorations */}
            <div style={{
                position: 'absolute',
                top: '-20%',
                left: '-10%',
                width: '500px',
                height: '500px',
                background: 'radial-gradient(circle, var(--color-accent-bg) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                opacity: 0.6,
                pointerEvents: 'none'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '-20%',
                right: '-10%',
                width: '600px',
                height: '600px',
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                opacity: 0.6,
                pointerEvents: 'none'
            }} />

            <div
                className="card-elevated animate-fadeInUp"
                style={{
                    width: '100%',
                    maxWidth: '420px',
                    padding: '48px 40px',
                    position: 'relative',
                    zIndex: 1
                }}
            >
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                    <Link
                        href="/"
                        className="hover-scale"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            textDecoration: 'none',
                            color: 'inherit'
                        }}
                    >
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-lg)',
                            background: 'var(--gradient-accent)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 16px rgba(99, 102, 241, 0.3)'
                        }}>
                            <FileText size={26} style={{ color: 'white' }} />
                        </div>
                        <span style={{ fontSize: '26px', fontWeight: 700 }}>Notion Lite</span>
                    </Link>
                </div>

                {/* Title */}
                <h1 style={{
                    fontSize: '28px',
                    fontWeight: 700,
                    textAlign: 'center',
                    marginBottom: '8px',
                    letterSpacing: '-0.02em'
                }}>
                    Welcome back
                </h1>
                <p style={{
                    textAlign: 'center',
                    color: 'var(--color-text-secondary)',
                    marginBottom: '32px',
                    fontSize: '15px'
                }}>
                    Sign in to continue to your workspace
                </p>

                {/* Error */}
                {error && (
                    <div
                        className="animate-fadeIn"
                        style={{
                            padding: '14px 18px',
                            backgroundColor: 'var(--color-error-bg)',
                            borderRadius: 'var(--radius-lg)',
                            color: 'var(--color-error)',
                            fontSize: '14px',
                            marginBottom: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            border: '1px solid rgba(239, 68, 68, 0.2)'
                        }}
                    >
                        <span style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--color-error)',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: 600,
                            flexShrink: 0
                        }}>!</span>
                        {(error as Error)?.message || 'Login failed. Please try again.'}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '13px',
                            fontWeight: 600,
                            marginBottom: '8px',
                            color: focusedField === 'email' ? 'var(--color-accent)' : 'var(--color-text-primary)',
                            transition: 'color var(--transition-fast)'
                        }}>
                            Email address
                        </label>
                        <input
                            type="email"
                            className="input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onFocus={() => setFocusedField('email')}
                            onBlur={() => setFocusedField(null)}
                            required
                            autoComplete="email"
                            style={{
                                padding: '12px 16px',
                                fontSize: '15px'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '28px' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '8px'
                        }}>
                            <label style={{
                                fontSize: '13px',
                                fontWeight: 600,
                                color: focusedField === 'password' ? 'var(--color-accent)' : 'var(--color-text-primary)',
                                transition: 'color var(--transition-fast)'
                            }}>
                                Password
                            </label>
                            <Link
                                href="/forgot-password"
                                style={{
                                    fontSize: '12px',
                                    color: 'var(--color-accent)',
                                    textDecoration: 'none',
                                    fontWeight: 500
                                }}
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="input"
                                style={{
                                    paddingRight: '48px',
                                    padding: '12px 16px',
                                    fontSize: '15px'
                                }}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setFocusedField('password')}
                                onBlur={() => setFocusedField(null)}
                                required
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '14px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--color-text-tertiary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '4px',
                                    borderRadius: 'var(--radius-sm)',
                                    transition: 'all var(--transition-fast)'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                                    e.currentTarget.style.color = 'var(--color-text-primary)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.color = 'var(--color-text-tertiary)';
                                }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary hover-glow"
                        disabled={isPending}
                        style={{
                            width: '100%',
                            padding: '14px',
                            fontSize: '15px',
                            fontWeight: 600
                        }}
                    >
                        {isPending ? (
                            <>
                                <div className="spinner spinner-sm" style={{ borderTopColor: 'white' }} />
                                Signing in...
                            </>
                        ) : (
                            <>
                                Sign in
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                {/* Divider */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    margin: '28px 0'
                }}>
                    <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
                    <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', fontWeight: 500 }}>
                        OR
                    </span>
                    <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
                </div>

                {/* Demo account hint */}
                <div style={{
                    padding: '14px 16px',
                    backgroundColor: 'var(--color-accent-bg)',
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: '24px',
                    border: '1px solid rgba(99, 102, 241, 0.1)'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '6px'
                    }}>
                        <Sparkles size={14} style={{ color: 'var(--color-accent)' }} />
                        <span style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: 'var(--color-accent)'
                        }}>
                            Demo Account
                        </span>
                    </div>
                    <p style={{
                        fontSize: '13px',
                        color: 'var(--color-text-secondary)',
                        lineHeight: 1.5
                    }}>
                        Try with <strong>demo@example.com</strong> and password <strong>demo123</strong>
                    </p>
                </div>

                {/* Register link */}
                <p style={{
                    textAlign: 'center',
                    fontSize: '14px',
                    color: 'var(--color-text-secondary)'
                }}>
                    Don&apos;t have an account?{' '}
                    <Link
                        href="/register"
                        style={{
                            color: 'var(--color-accent)',
                            textDecoration: 'none',
                            fontWeight: 600
                        }}
                    >
                        Create account
                    </Link>
                </p>
            </div>
        </div>
    );
}
