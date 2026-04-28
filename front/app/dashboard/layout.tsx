'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/sidebar';
import Navbar from '@/components/navbar';
import { isAuthenticated } from '@/lib/auth';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard/add-sale':   'Ajouter une Vente',
  '/dashboard/sales-list': 'Liste des Ventes',
  '/dashboard/analytics':  'Tableau de Bord Analytique',
  '/dashboard/profile':    'Mon Profil',
  '/dashboard/users':      'Gestion des Utilisateurs',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login');
    } else {
      setAuthChecked(true);
    }
  }, [router]);

  if (!authChecked) {
    return (
      <div style={{
        minHeight: '100vh', background: '#050505',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>Vérification de l&apos;authentification...</p>
        </div>
      </div>
    );
  }

  const sidebarWidth = collapsed ? 72 : 260;
  const title = PAGE_TITLES[pathname] || 'Dashboard';

  return (
    <div style={{ minHeight: '100vh', background: '#050505' }}>
      {/* Sidebar */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main content */}
      <div style={{
        marginLeft: sidebarWidth,
        transition: 'margin-left 0.3s cubic-bezier(0.4,0,0.2,1)',
        minHeight: '100vh',
      }}>
        {/* Navbar */}
        <Navbar title={title} sidebarWidth={sidebarWidth} />

        {/* Page content */}
        <main style={{ padding: '88px 32px 40px', maxWidth: 1400 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
