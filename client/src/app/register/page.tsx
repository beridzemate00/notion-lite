'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useRegister } from '@/hooks/use-auth';
import { FileText, Eye, EyeOff, Check, ArrowRight, Sparkles, Shield } from 'lucide-react';

export default function RegisterPage() {
    const router = useRouter();
    const { mutate: register, isPending, error } = useRegister();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);

    const passwordRequirements = [
        { label: 'At least 8 characters', met: password.length >= 8 },
        { label: 'Contains a number', met: /\d/.test(password) },
        { label: 'Contains a letter', met: /[a-zA-Z]/.test(password) },
    ];

    const allRequirementsMet = passwordRequirements.every(req => req.met);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password.length < 8) return;

        register(
            { name, email, password },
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
                top: '-15%',
                right: '-5%',
                width: '500px',
                height: '500px',
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                opacity: 0.7,
                pointerEvents: 'none'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '-15%',
                left: '-5%',
                width: '500px',
                height: '500px',
                background: 'radial-gradient(circle, var(--color-accent-bg) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                opacity: 0.7,
                pointerEvents: 'none'
            }} />

            <div
                className="card-elevated animate-fadeInUp"
                style={{
                    width: '100%',
                    maxWidth: '440px',
                    padding: '48px 40px',
                    position: 'relative',
                    zIndex: 1
                }}
            >
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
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
                    Create your account
                </h1>
                <p style={{
                    textAlign: 'center',
                    color: 'var(--color-text-secondary)',
                    marginBottom: '32px',
                    fontSize: '15px'
                }}>
                    Start organizing your thoughts today — it&apos;s free!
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
                        {(error as Error)?.message || 'Registration failed. Please try again.'}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '18px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '13px',
                            fontWeight: 600,
                            marginBottom: '8px',
                            color: focusedField === 'name' ? 'var(--color-accent)' : 'var(--color-text-primary)',
                            transition: 'color var(--transition-fast)'
                        }}>
                            Full name
                        </label>
                        <input
                            type="text"
                            className="input"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onFocus={() => setFocusedField('name')}
                            onBlur={() => setFocusedField(null)}
                            required
                            autoComplete="name"
                            style={{
                                padding: '12px 16px',
                                fontSize: '15px'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '18px' }}>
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

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '13px',
                            fontWeight: 600,
                            marginBottom: '8px',
                            color: focusedField === 'password' ? 'var(--color-accent)' : 'var(--color-text-primary)',
                            transition: 'color var(--transition-fast)'
                        }}>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="input"
                                style={{
                                    paddingRight: '48px',
                                    padding: '12px 16px',
                                    fontSize: '15px'
                                }}
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setFocusedField('password')}
                                onBlur={() => setFocusedField(null)}
                                required
                                autoComplete="new-password"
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

                    {/* Password requirements */}
                    <div style={{
                        marginBottom: '24px',
                        padding: '14px 16px',
                        backgroundColor: 'var(--color-bg-secondary)',
                        borderRadius: 'var(--radius-lg)',
                        border: '1px solid var(--color-border)'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            marginBottom: '10px'
                        }}>
                            <Shield size={14} style={{ color: 'var(--color-text-tertiary)' }} />
                            <span style={{
                                fontSize: '12px',
                                fontWeight: 600,
                                color: 'var(--color-text-tertiary)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}>
                                Password strength
                            </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {passwordRequirements.map((req, index) => (
                                <div
                                    key={index}
                                    className="animate-fadeIn"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        fontSize: '13px',
                                        color: req.met ? 'var(--color-success)' : 'var(--color-text-tertiary)',
                                        transition: 'color var(--transition-fast)'
                                    }}
                                >
                                    <div style={{
                                        width: '16px',
                                        height: '16px',
                                        borderRadius: 'var(--radius-full)',
                                        backgroundColor: req.met ? 'var(--color-success)' : 'var(--color-bg-tertiary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'all var(--transition-fast)'
                                    }}>
                                        {req.met && <Check size={10} style={{ color: 'white' }} />}
                                    </div>
                                    {req.label}
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary hover-glow"
                        disabled={isPending || !allRequirementsMet}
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
                                Creating account...
                            </>
                        ) : (
                            <>
                                Create account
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

                {/* Benefits */}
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
                        marginBottom: '8px'
                    }}>
                        <Sparkles size={14} style={{ color: 'var(--color-accent)' }} />
                        <span style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: 'var(--color-accent)'
                        }}>
                            What you get
                        </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {['Unlimited workspaces', 'Real-time collaboration', 'Free forever'].map(item => (
                            <div
                                key={item}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    fontSize: '13px',
                                    color: 'var(--color-text-secondary)'
                                }}
                            >
                                <Check size={12} style={{ color: 'var(--color-success)' }} />
                                {item}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Login link */}
                <p style={{
                    textAlign: 'center',
                    fontSize: '14px',
                    color: 'var(--color-text-secondary)'
                }}>
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        style={{
                            color: 'var(--color-accent)',
                            textDecoration: 'none',
                            fontWeight: 600
                        }}
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
