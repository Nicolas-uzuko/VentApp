'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { BarChart2, TrendingUp, TrendingDown, Package, ShoppingCart, RefreshCw } from 'lucide-react';
import { SalesBarChart, SalesPieChart } from '@/components/charts';
import { getBilan } from '@/lib/api';
import { useToast } from '@/components/toast-provider';

interface Vente {
  id: number;
  num_produit: string;
  design: string;
  prix: number;
  quantite: number;
  montant: number;
}

interface BilanData {
  minProduct: Vente | null;
  maxProduct: Vente | null;
  totalAmount: number;
  totalQuantity: number;
  allSales: Vente[];
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}

function StatCard({ icon, label, value, sub, accent }: StatCardProps) {
  return (
    <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
      {accent && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
        }} />
      )}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 40, height: 40,
          background: 'rgba(255,255,255,0.07)',
          border: '1px solid rgba(255,255,255,0.09)',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {icon}
        </div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 6 }}>
        {value}
      </div>
      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export default function AnalyticsPage() {
  const { showToast } = useToast();
  const [bilan, setBilan]           = useState<BilanData | null>(null);
  const [isLoading, setIsLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBilan = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setRefreshing(true);
    try {
      const res = await getBilan();
      setBilan(res.data.data);
    } catch {
      if (!silent) showToast('Impossible de charger les statistiques', 'error');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => { fetchBilan(); }, [fetchBilan]);

  // Préparer les données pour les graphiques
  const barData = bilan?.allSales?.map((v) => ({
    name: v.design.length > 14 ? v.design.slice(0, 14) + '…' : v.design,
    montant: parseFloat(String(v.montant)),
  })) || [];

  const pieData = bilan?.allSales?.slice(0, 6).map((v) => ({
    name: v.design.length > 16 ? v.design.slice(0, 16) + '…' : v.design,
    value: parseFloat(String(v.montant)),
  })) || [];

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  if (!bilan) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 15 }}>Impossible de charger les données</p>
        <button className="btn-ghost" onClick={() => fetchBilan()} style={{ marginTop: 16 }}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{
              width: 38, height: 38,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <BarChart2 size={18} color="#ffffff" />
            </div>
            <h2 className="section-title">Analytiques & Statistiques</h2>
          </div>
          <p className="section-subtitle" style={{ paddingLeft: 50 }}>
            Vue d&apos;ensemble de vos performances commerciales
          </p>
        </div>
        <button
          className="btn-ghost"
          onClick={() => fetchBilan(true)}
          disabled={refreshing}
          style={{ padding: '8px 16px' }}
        >
          <RefreshCw size={15} style={{ animation: refreshing ? 'spin 0.7s linear infinite' : 'none' }} />
          Actualiser
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard
          icon={<TrendingUp size={18} color="rgba(255,255,255,0.7)" />}
          label="Vente Maximum"
          value={bilan.maxProduct
            ? parseFloat(String(bilan.maxProduct.montant)).toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })
            : '—'
          }
          sub={bilan.maxProduct?.design}
          accent
        />
        <StatCard
          icon={<TrendingDown size={18} color="rgba(255,255,255,0.7)" />}
          label="Vente Minimum"
          value={bilan.minProduct
            ? parseFloat(String(bilan.minProduct.montant)).toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })
            : '—'
          }
          sub={bilan.minProduct?.design}
        />
        <StatCard
          icon={<ShoppingCart size={18} color="rgba(255,255,255,0.7)" />}
          label="Chiffre d'Affaires Total"
          value={bilan.totalAmount.toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })}
          sub="Cumul de toutes les ventes"
          accent
        />
        <StatCard
          icon={<Package size={18} color="rgba(255,255,255,0.7)" />}
          label="Produits Vendus"
          value={bilan.totalQuantity.toLocaleString('fr-FR')}
          sub="Unités au total"
        />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 20, marginBottom: 24 }}>
        {/* Bar chart */}
        <div style={{
          background: 'rgba(10,10,10,0.85)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 18,
          padding: 28,
        }}>
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#ffffff' }}>Montant par Produit</h3>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 3 }}>Top ventes par montant total</p>
          </div>
          <SalesBarChart data={barData} />
        </div>

        {/* Pie chart */}
        <div style={{
          background: 'rgba(10,10,10,0.85)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 18,
          padding: 28,
        }}>
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#ffffff' }}>Répartition des Ventes</h3>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 3 }}>Distribution par produit (Top 6)</p>
          </div>
          <SalesPieChart data={pieData} />
        </div>
      </div>

      {/* Recent sales table */}
      <div style={{
        background: 'rgba(10,10,10,0.85)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 18,
        overflow: 'hidden',
      }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: '#ffffff' }}>Résumé des Ventes Récentes</h3>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 3 }}>Les 10 dernières transactions les plus importantes</p>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>N° Produit</th>
                <th>Désignation</th>
                <th>Prix Unit.</th>
                <th>Quantité</th>
                <th>Montant</th>
                <th>Part (%)</th>
              </tr>
            </thead>
            <tbody>
              {bilan.allSales.map((v) => {
                const part = bilan.totalAmount > 0
                  ? ((parseFloat(String(v.montant)) / bilan.totalAmount) * 100).toFixed(1)
                  : '0.0';
                return (
                  <tr key={v.id}>
                    <td><span className="badge badge-white">{v.num_produit}</span></td>
                    <td style={{ color: '#ffffff', fontWeight: 500 }}>{v.design}</td>
                    <td>{parseFloat(String(v.prix)).toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })}</td>
                    <td>{v.quantite}</td>
                    <td style={{ fontWeight: 600, color: '#ffffff' }}>
                      {parseFloat(String(v.montant)).toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          height: 4, flex: 1, maxWidth: 80,
                          background: 'rgba(255,255,255,0.08)',
                          borderRadius: 2, overflow: 'hidden',
                        }}>
                          <div style={{
                            height: '100%',
                            width: `${part}%`,
                            background: '#ffffff',
                            borderRadius: 2,
                          }} />
                        </div>
                        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', minWidth: 36 }}>{part}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
