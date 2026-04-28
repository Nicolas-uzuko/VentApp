'use client';

import React, { useState, useRef, useEffect } from 'react';
import { LogOut, User, ChevronDown, UserCircle, AlertTriangle, X } from 'lucide-react';
import { logout, getUser } from '@/lib/auth';
import Link from 'next/link';

interface NavbarProps {
  title: string;
  sidebarWidth: number;
}

export default function Navbar({ title, sidebarWidth }: NavbarProps) {
  const user = getUser();
  const [isOpen, setIsOpen] = useState(false);
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fermer le dropdown si on clique ailleurs
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogoutClick = () => {
    setIsOpen(false);
    setShowConfirmLogout(true);
  };

  return (
    <>
      <header style={{
        position: 'fixed',
        top: 0,
        left: sidebarWidth,
        right: 0,
        height: 64,
        background: 'rgba(5,5,5,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 28px',
        zIndex: 99,
        transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1)',
      }}>
        {/* Title */}
        <div>
          <h1 style={{ fontSize: 17, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.01em' }}>
            {title}
          </h1>
        </div>

        {/* Right side - Profile Dropdown */}
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="nav-item"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 14px',
              background: isOpen ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              color: '#fff'
            }}
          >
            <div style={{
              width: 24,
              height: 24,
              background: 'linear-gradient(135deg, #fff 0%, #e0e0e0 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <User size={13} color="#000" />
            </div>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
              {user?.email?.split('@')[0] || 'Utilisateur'}
            </span>
            <ChevronDown size={14} style={{ 
              opacity: 0.5, 
              transform: isOpen ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s ease'
            }} />
          </button>

          {/* Dropdown Menu */}
          {isOpen && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              width: 200,
              background: '#111',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              padding: '6px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              overflow: 'hidden',
            }}>
              <Link 
                href="/dashboard/profile"
                className="nav-item"
                onClick={() => setIsOpen(false)}
                style={{ padding: '10px 12px', borderRadius: 8 }}
              >
                <UserCircle size={16} />
                <span>Mon Profil</span>
              </Link>
              
              <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '4px 8px' }} />
              
              <button
                onClick={handleLogoutClick}
                className="nav-item"
                style={{ 
                  padding: '10px 12px', 
                  borderRadius: 8, 
                  width: '100%', 
                  textAlign: 'left',
                  color: '#ff4d4d',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <LogOut size={16} />
                <span>Déconnexion</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Confirmation Modal */}
      {showConfirmLogout && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          padding: 20,
        }}>
          <div 
            className="animate-slide-up"
            style={{
              width: '100%',
              maxWidth: 400,
              background: '#0a0a0a',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 24,
              padding: 32,
              textAlign: 'center',
            }}
          >
            <div style={{
              width: 64,
              height: 64,
              background: 'rgba(255,77,77,0.1)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              color: '#ff4d4d'
            }}>
              <AlertTriangle size={32} />
            </div>
            
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 12 }}>
              Déconnexion
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15, lineHeight: 1.5, marginBottom: 32 }}>
              Êtes-vous sûr de vouloir vous déconnecter ? Vous devrez saisir vos identifiants pour revenir.
            </p>
            
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setShowConfirmLogout(false)}
                className="nav-item"
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  padding: '12px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600
                }}
              >
                Annuler
              </button>
              <button
                onClick={logout}
                style={{
                  flex: 1,
                  background: '#ff4d4d',
                  border: 'none',
                  borderRadius: 12,
                  padding: '12px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600
                }}
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
