'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { List, RefreshCw, Search } from 'lucide-react';
import SalesTable, { Vente } from '@/components/sales-table';
import { getVentes } from '@/lib/api';
import { useToast } from '@/components/toast-provider';

export default function SalesListPage() {
  const { showToast } = useToast();
  const [ventes, setVentes]         = useState<Vente[]>([]);
  const [filtered, setFiltered]     = useState<Vente[]>([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [search, setSearch]         = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchVentes = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setRefreshing(true);
    try {
      const res = await getVentes();
      setVentes(res.data.data);
    } catch {
      if (!silent) showToast('Impossible de charger les ventes', 'error');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => { fetchVentes(); }, [fetchVentes]);

  // Filtre de recherche côté client
  useEffect(() => {
    if (!search.trim()) {
      setFiltered(ventes);
    } else {
      const q = search.toLowerCase();
      setFiltered(ventes.filter((v) =>
        v.num_produit.toLowerCase().includes(q) ||
        v.design.toLowerCase().includes(q)
      ));
    }
  }, [search, ventes]);

  const totalMontant = ventes.reduce((acc, v) => acc + parseFloat(String(v.montant)), 0);

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{
              width: 38, height: 38,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <List size={18} color="#ffffff" />
            </div>
            <h2 className="section-title">Liste des Ventes</h2>
          </div>
          <p className="section-subtitle" style={{ paddingLeft: 50 }}>
            {ventes.length} vente{ventes.length > 1 ? 's' : ''} enregistrée{ventes.length > 1 ? 's' : ''} — Total :{' '}
            <strong style={{ color: '#ffffff' }}>
              {totalMontant.toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })}
            </strong>
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          {/* Recherche */}
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
              color: 'rgba(255,255,255,0.25)', pointerEvents: 'none',
            }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher..."
              className="input-dark"
              style={{ paddingLeft: 36, width: 200, height: 40 }}
            />
          </div>

          {/* Refresh */}
          <button
            className="btn-ghost"
            onClick={() => fetchVentes(true)}
            disabled={refreshing}
            style={{ padding: '8px 16px', height: 40 }}
          >
            <RefreshCw size={15} style={{ animation: refreshing ? 'spin 0.7s linear infinite' : 'none' }} />
            {!refreshing ? 'Actualiser' : 'Actualisation...'}
          </button>
        </div>
      </div>

      {/* Table card */}
      <div style={{
        background: 'rgba(10,10,10,0.85)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 18,
        overflow: 'hidden',
      }}>
        {/* Table header info */}
        {!isLoading && (
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>
              {filtered.length !== ventes.length
                ? `${filtered.length} résultat${filtered.length > 1 ? 's' : ''} pour "${search}"`
                : `${ventes.length} entrée${ventes.length > 1 ? 's' : ''}`
              }
            </span>
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{
                  fontSize: 12, color: 'rgba(255,255,255,0.4)', background: 'none',
                  border: 'none', cursor: 'pointer',
                }}
              >
                Effacer la recherche
              </button>
            )}
          </div>
        )}

        <SalesTable
          ventes={filtered}
          onRefresh={() => fetchVentes(true)}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
