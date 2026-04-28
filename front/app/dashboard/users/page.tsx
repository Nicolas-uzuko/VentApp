'use client';

import React, { useState, useEffect } from 'react';
import { UserPlus, Mail, Lock, Shield, CheckCircle2, AlertCircle, Plus } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { registerApi } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function AddUserPage() {
  const user = getUser();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Redirige si pas super_admin
    if (user && user.role !== 'super_admin') {
      router.push('/dashboard/analytics');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      await registerApi({ email, password, role });
      setMessage({ type: 'success', text: `L'utilisateur ${email} a été créé avec succès.` });
      setEmail('');
      setPassword('');
      setRole('user');
    } catch (err: any) {
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.message || 'Une erreur est survenue lors de la création.' 
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'super_admin') return null;

  return (
    <main style={{ maxWidth: 640, margin: '40px auto', padding: '0 20px' }}>
      <div className="card" style={{ padding: 40, borderRadius: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
          <div style={{
            width: 56,
            height: 56,
            background: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid rgba(34, 197, 94, 0.2)',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#4ade80'
          }}>
            <UserPlus size={28} />
          </div>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: '#fff' }}>Ajouter un Utilisateur</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>Créez un nouvel accès pour un collaborateur</p>
          </div>
        </div>

        {message.text && (
          <div style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: message.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${message.type === 'success' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
            color: message.type === 'success' ? '#4ade80' : '#f87171',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 24,
            fontSize: 14
          }}>
            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginLeft: 4 }}>
              Adresse Email
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="email"
                className="input-field"
                style={{ paddingLeft: 48 }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="email@exemple.com"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginLeft: 4 }}>
              Mot de Passe initial
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="password"
                className="input-field"
                style={{ paddingLeft: 48 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginLeft: 4 }}>
              Rôle de l'utilisateur
            </label>
            <div style={{ position: 'relative' }}>
              <Shield size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <select
                className="input-field"
                style={{ paddingLeft: 48, appearance: 'none' }}
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="user" style={{ background: '#1a1a1a' }}>Utilisateur standard</option>
                <option value="admin" style={{ background: '#1a1a1a' }}>Administrateur</option>
                <option value="super_admin" style={{ background: '#1a1a1a' }}>Super Administrateur</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ 
              marginTop: 8, 
              height: 48, 
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
              border: 'none'
            }}
          >
            {loading ? 'Création...' : (
              <>
                <Plus size={18} />
                <span>Créer l'utilisateur</span>
              </>
            )}
          </button>
        </form>

        <div style={{ marginTop: 24, fontSize: 13, color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
          L'utilisateur pourra ensuite modifier son propre mot de passe dans son profil.
        </div>
      </div>
    </main>
  );
}
