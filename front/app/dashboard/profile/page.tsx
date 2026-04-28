'use client';

import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { getUser, setAuth, getToken } from '@/lib/auth';
import { updateProfileApi } from '@/lib/api';

export default function ProfilePage() {
  const user = getUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setEmail(user.email);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (password && password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas.' });
      return;
    }

    setLoading(true);
    try {
      const data: { email: string; password?: string } = { email };
      if (password) data.password = password;

      await updateProfileApi(data);
      
      // Mettre à jour les infos locales
      if (user) {
        const token = getToken();
        if (token) {
          setAuth(token, { ...user, email });
        }
      }

      setMessage({ type: 'success', text: 'Profil mis à jour avec succès.' });
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.message || 'Une erreur est survenue lors de la mise à jour.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 640, margin: '40px auto', padding: '0 20px' }}>
      <div className="card" style={{ padding: 40, borderRadius: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
          <div style={{
            width: 56,
            height: 56,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff'
          }}>
            <User size={28} />
          </div>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: '#fff' }}>Mon Profil</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>Gérez vos informations personnelles</p>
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
                placeholder="votre@email.com"
              />
            </div>
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '8px 0' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginLeft: 4 }}>
              Nouveau Mot de Passe (optionnel)
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="password"
                className="input-field"
                style={{ paddingLeft: 48 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginLeft: 4 }}>
              Confirmer le Mot de Passe
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="password"
                className="input-field"
                style={{ paddingLeft: 48 }}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ marginTop: 8, height: 48, justifyContent: 'center' }}
          >
            {loading ? 'Mise à jour...' : (
              <>
                <Save size={18} />
                <span>Sauvegarder les modifications</span>
              </>
            )}
          </button>
        </form>

        <div style={{ marginTop: 32, padding: 20, background: 'rgba(255,255,255,0.02)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
            Informations de compte
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>Rôle actuel</span>
            <span style={{ 
              fontSize: 12, 
              padding: '4px 10px', 
              background: 'rgba(255,255,255,0.1)', 
              borderRadius: 6, 
              color: '#fff',
              fontWeight: 600,
              textTransform: 'capitalize'
            }}>
              {user?.role?.replace('_', ' ') || 'Utilisateur'}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
