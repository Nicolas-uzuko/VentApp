'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail, TrendingUp, ArrowRight } from 'lucide-react';
import { loginApi } from '@/lib/api';
import { setAuth, isAuthenticated } from '@/lib/auth';
import { useToast } from '@/components/toast-provider';
import type { Metadata } from 'next';

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isAuthenticated()) router.replace('/dashboard/analytics');
  }, [router]);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const res = await loginApi(data);
      const { token, user } = res.data;
      setAuth(token, user);
      showToast('Connexion réussie — Bienvenue !', 'success');
      router.push('/dashboard/analytics');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Identifiants incorrects';
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main style={{
      minHeight: '100vh',
      background: '#050505',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background decoration */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(255,255,255,0.04) 0%, transparent 70%)',
      }} />
      <div style={{
        position: 'absolute', top: '20%', left: '10%', width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(255,255,255,0.02) 0%, transparent 70%)',
        borderRadius: '50%', filter: 'blur(60px)',
      }} />
      <div style={{
        position: 'absolute', bottom: '20%', right: '10%', width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(255,255,255,0.015) 0%, transparent 70%)',
        borderRadius: '50%', filter: 'blur(80px)',
      }} />

      {/* Login Card */}
      <div className="animate-slide-up" style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56,
            background: '#ffffff',
            borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 0 40px rgba(255,255,255,0.08)',
          }}>
            <TrendingUp size={26} color="#000000" />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.03em' }}>
            VentesApp
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.35)', marginTop: 6 }}>
            Connectez-vous à votre espace de gestion
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(10,10,10,0.9)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 20,
          padding: 36,
          backdropFilter: 'blur(30px)',
        }}>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Email */}
            <div style={{ marginBottom: 18 }}>
              <label className="form-label">Adresse Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.25)', pointerEvents: 'none',
                }} />
                <input
                  {...register('email')}
                  type="email"
                  autoComplete="email"
                  className="input-dark"
                  placeholder="admin@ventes.com"
                  style={{ paddingLeft: 42 }}
                />
              </div>
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: 28 }}>
              <label className="form-label">Mot de Passe</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{
                  position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.25)', pointerEvents: 'none',
                }} />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input-dark"
                  placeholder="••••••••"
                  style={{ paddingLeft: 42, paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'rgba(255,255,255,0.3)', display: 'flex', padding: 4,
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading}
              style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15 }}
            >
              {isLoading ? (
                <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />Connexion en cours...</>
              ) : (
                <>Se Connecter<ArrowRight size={16} /></>
              )}
            </button>
          </form>

          {/* Test credentials
          <div style={{
            marginTop: 24, padding: '14px 16px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 10,
          }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', textAlign: 'center', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Compte de démonstration
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'rgba(255,255,255,0.4)' }}>Email</span>
              <code style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'monospace' }}>admin@ventes.com</code>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 4 }}>
              <span style={{ color: 'rgba(255,255,255,0.4)' }}>Mot de passe</span>
              <code style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'monospace' }}>admin123</code>
            </div>
          </div> */}
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.2)', marginTop: 24 }}>
          © 2026 VentesApp — Gestion des Ventes
        </p>
      </div>
    </main>
  );
}
