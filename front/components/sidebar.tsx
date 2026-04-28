'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  PlusCircle,
  List,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  UserPlus
} from 'lucide-react';
import { getUser } from '@/lib/auth';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export default function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const user = getUser();

  const navItems = [
    { label: 'Analytiques',       href: '/dashboard/analytics',  icon: LayoutDashboard },
    { label: 'Ajouter une Vente', href: '/dashboard/add-sale',   icon: PlusCircle },
    { label: 'Liste des Ventes',  href: '/dashboard/sales-list', icon: List },
  ];

  // Seul le super admin peut voir la gestion des utilisateurs
  if (user?.role === 'super_admin') {
    navItems.push({ label: 'Utilisateurs', href: '/dashboard/users', icon: UserPlus });
  }

  return (
    <aside
      className="sidebar"
      style={{
        width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <div style={{
        padding: '20px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        minHeight: 64,
      }}>
        <div style={{
          width: 36,
          height: 36,
          background: '#ffffff',
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <TrendingUp size={18} color="#000000" />
        </div>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#ffffff', whiteSpace: 'nowrap' }}>
              VentesApp
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap' }}>
              Gestion des Ventes
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {!collapsed && (
          <div style={{ fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.2)', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '4px 8px 12px' }}>
            Navigation
          </div>
        )}
        {navItems.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link key={href} href={href} className={`nav-item ${isActive ? 'active' : ''}`}
              title={collapsed ? label : undefined}
              style={{ justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '10px' : '10px 14px' }}
            >
              <Icon size={18} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Toggle button */}
      <div style={{ padding: '16px 10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="nav-item"
          style={{ width: '100%', justifyContent: collapsed ? 'center' : 'flex-start', border: 'none', background: 'none' }}
        >
          {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /><span>Réduire</span></>}
        </button>
      </div>
    </aside>
  );
}
