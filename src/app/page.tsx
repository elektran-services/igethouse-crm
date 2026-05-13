'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Eye, EyeOff, Mail, Lock, Package, Target, Briefcase } from 'lucide-react';

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  React.useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const success = await login(email, password);
    if (success) {
      router.push('/dashboard');
    } else {
      setError('Invalid email or password. Please try again.');
    }
    setLoading(false);
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg-primary)' }}>
        <div style={{ color: 'var(--accent-yellow)', fontSize: 18, fontWeight: 600 }}>Loading...</div>
      </div>
    );
  }

  return (
    <div className="login-wrapper">
      {/* Left Hero */}
      <div className="login-hero">
        {/* Animated background grid */}
        <div className="hero-grid" />
        
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', width: '100%', maxWidth: 900 }}>
          {/* Brand with enhanced logo */}
          <div className="logo-container" style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 32,
            width: 760,
            maxWidth: '90vw',
            height: 200,
            background: 'linear-gradient(135deg, #105A41 0%, #105A41 100%)',
            borderRadius: 20,
            padding: 40,
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(16, 90, 65, 0.25), 0 0 0 1px rgba(255,255,255,0.1)',
            transform: 'translateY(0)',
            transition: 'transform 0.3s ease',
          }}>
            {/* Glow effect */}
            <div style={{
              position: 'absolute',
              inset: -2,
              background: 'linear-gradient(135deg, rgba(16,90,65,0.4), rgba(16,90,65,0.3))',
              filter: 'blur(20px)',
              opacity: 0.6,
              zIndex: -1,
            }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/igethouse-logo.png" alt="iGetHouse Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>

          <h1 style={{
            fontSize: 56,
            fontWeight: 900,
            color: '#fff',
            letterSpacing: '-0.04em',
            lineHeight: 1.1,
            marginBottom: 12,
            fontFamily: 'Barlow Condensed, sans-serif',
            textShadow: '0 2px 20px rgba(0,0,0,0.3)'
          }}>
            iGetHouse<br />
            <span style={{ 
              background: 'linear-gradient(135deg, #ef6f1a 0%, #f59e0b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>Sales Dashboard</span>
          </h1>

          <p style={{
            fontSize: 18,
            color: '#94a3b8',
            maxWidth: 480,
            lineHeight: 1.7,
            margin: '0 auto 40px',
            fontFamily: 'Barlow, sans-serif',
            fontWeight: 500
          }}>
            Strategize success. Big decisions, bold moves.
          </p>

          {/* Enhanced Stats preview */}
          <div style={{
            display: 'flex',
            gap: 16,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            {[
              { label: 'Product Lines', value: '7', Icon: Package },
              { label: 'Q2 Target', value: '₦35.1M', Icon: Target },
              { label: 'Deal Types', value: '58', Icon: Briefcase },
            ].map((stat, i) => (
              <div 
                key={i} 
                className="stat-card"
                style={{
                  padding: '20px 28px',
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)',
                  minWidth: 150,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                }}>
                {/* Hover glow effect */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(135deg, rgba(239,111,26,0.1), rgba(124,58,237,0.05))',
                  opacity: 0,
                  transition: 'opacity 0.3s ease',
                }} className="stat-glow" />
                
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <stat.Icon size={28} color="#ef6f1a" style={{ marginBottom: 8 }} />
                  <div style={{ 
                    fontSize: 32, 
                    fontWeight: 900, 
                    background: 'linear-gradient(135deg, #ef6f1a 0%, #f59e0b 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    marginBottom: 4
                  }}>{stat.value}</div>
                  <div style={{ fontSize: 13, color: '#94a3b8', fontWeight: 600, letterSpacing: '0.05em' }}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced floating gradient orbs */}
        <div className="orb orb-1" style={{
          position: 'absolute',
          bottom: -150,
          right: -150,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(239,111,26,0.15) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }} />
        <div className="orb orb-2" style={{
          position: 'absolute',
          top: -100,
          left: -100,
          width: 350,
          height: 350,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }} />
        <div className="orb orb-3" style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,212,170,0.08) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }} />
      </div>

      {/* Right Form */}
      <div className="login-form-wrapper">
        <div style={{
          width: '100%',
          maxWidth: 400,
          padding: 40,
          borderRadius: 20,
          background: 'rgba(10, 46, 31, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 0 80px rgba(239, 111, 26, 0.05)',
        }}>
          <h2 style={{
            fontSize: 24,
            fontWeight: 800,
            color: '#fff',
            marginBottom: 8,
          }}>
            Welcome Back
          </h2>
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 32 }}>
            Sign in to your dashboard
          </p>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 8 }}>
                Email Address
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 16px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${error ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.06)'}`,
                transition: 'border-color 0.2s',
              }}>
                <Mail size={16} color="#64748b" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                  placeholder="you@company.com"
                  required
                  style={{
                    flex: 1,
                    background: 'none',
                    border: 'none',
                    outline: 'none',
                    color: '#fff',
                    fontSize: 14,
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 8 }}>
                Password
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 16px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${error ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.06)'}`,
                transition: 'border-color 0.2s',
              }}>
                <Lock size={16} color="#64748b" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                  placeholder="Enter your password"
                  required
                  style={{
                    flex: 1,
                    background: 'none',
                    border: 'none',
                    outline: 'none',
                    color: '#fff',
                    fontSize: 14,
                    fontFamily: 'inherit',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  {showPassword ? <EyeOff size={16} color="#64748b" /> : <Eye size={16} color="#64748b" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.2)',
                color: '#f87171',
                fontSize: 13,
                marginBottom: 16,
              }}>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-gradient"
              style={{
                width: '100%',
                fontSize: 15,
                padding: '14px 24px',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          {/* Footer */}
          <div style={{
            marginTop: 32,
            paddingTop: 20,
            borderTop: '1px solid rgba(255,255,255,0.06)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 11, color: '#475569' }}>
              iicocece.com · igethouse.ng · prestigiahomes.ng
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
