'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useRegister } from '@/hooks/use-auth';
import { FileText, Eye, EyeOff, Check } from 'lucide-react';

export default function RegisterPage() {
    const router = useRouter();
    const { mutate: register, isPending, error } = useRegister();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const passwordRequirements = [
        { label: 'At least 8 characters', met: password.length >= 8 },
    ];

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
            backgroundColor: 'var(--color-bg-secondary)',
            padding: '20px'
        }}>
            <div className="card" style={{
                width: '100%',
                maxWidth: '400px',
                padding: '40px'
            }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <Link href="/" style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        textDecoration: 'none',
                        color: 'inherit'
                    }}>
                        <FileText size={32} style={{ color: 'var(--color-accent)' }} />
                        <span style={{ fontSize: '24px', fontWeight: 600 }}>Notion Lite</span>
                    </Link>
                </div>

                {/* Title */}
                <h1 style={{
                    fontSize: '24px',
                    fontWeight: 600,
                    textAlign: 'center',
                    marginBottom: '8px'
                }}>
                    Create your account
                </h1>
                <p style={{
                    textAlign: 'center',
                    color: 'var(--color-text-secondary)',
                    marginBottom: '32px'
                }}>
                    Start organizing your thoughts today
                </p>

                {/* Error */}
                {error && (
                    <div style={{
                        padding: '12px 16px',
                        backgroundColor: 'rgba(224, 62, 62, 0.1)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--color-error)',
                        fontSize: '14px',
                        marginBottom: '24px'
                    }}>
                        {(error as Error)?.message || 'Registration failed. Please try again.'}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '14px',
                            fontWeight: 500,
                            marginBottom: '6px'
                        }}>
                            Name
                        </label>
                        <input
                            type="text"
                            className="input"
                            placeholder="John Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            autoComplete="name"
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '14px',
                            fontWeight: 500,
                            marginBottom: '6px'
                        }}>
                            Email
                        </label>
                        <input
                            type="email"
                            className="input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: '14px',
                            fontWeight: 500,
                            marginBottom: '6px'
                        }}>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="input"
                                style={{ paddingRight: '44px' }}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoComplete="new-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--color-text-tertiary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {/* Password requirements */}
                    <div style={{ marginBottom: '24px' }}>
                        {passwordRequirements.map((req, index) => (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontSize: '13px',
                                    color: req.met ? 'var(--color-success)' : 'var(--color-text-tertiary)'
                                }}
                            >
                                <Check size={14} />
                                {req.label}
                            </div>
                        ))}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isPending || password.length < 8}
                        style={{ width: '100%', padding: '12px' }}
                    >
                        {isPending ? (
                            <>
                                <div className="spinner" style={{ width: '16px', height: '16px' }} />
                                Creating account...
                            </>
                        ) : (
                            'Create account'
                        )}
                    </button>
                </form>

                {/* Login link */}
                <p style={{
                    textAlign: 'center',
                    marginTop: '24px',
                    fontSize: '14px',
                    color: 'var(--color-text-secondary)'
                }}>
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        style={{ color: 'var(--color-accent)', textDecoration: 'none', fontWeight: 500 }}
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
