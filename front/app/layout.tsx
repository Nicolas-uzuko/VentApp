import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/toast-provider';

export const metadata: Metadata = {
  title: 'VentesApp — Gestion des Ventes',
  description: 'Dashboard de gestion des ventes — suivi, analytics et statistiques en temps réel',
  keywords: ['ventes', 'gestion', 'dashboard', 'analytics'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
