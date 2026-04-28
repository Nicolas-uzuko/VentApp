'use client';

import React, { useState } from 'react';
import { Pencil, Trash2, AlertTriangle, X } from 'lucide-react';
import SaleForm, { VenteFormData } from './sale-form';
import { updateVente, deleteVente } from '@/lib/api';
import { useToast } from './toast-provider';

export interface Vente {
  id: number;
  num_produit: string;
  design: string;
  prix: number;
  quantite: number;
  montant: number;
}

interface SalesTableProps {
  ventes: Vente[];
  onRefresh: () => void;
  isLoading: boolean;
}

export default function SalesTable({ ventes, onRefresh, isLoading }: SalesTableProps) {
  const { showToast } = useToast();
  const [editTarget, setEditTarget] = useState<Vente | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vente | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ─── Edit ─────────────────────────────────────────────
  const handleEdit = async (data: VenteFormData) => {
    if (!editTarget) return;
    setEditLoading(true);
    try {
      await updateVente(editTarget.id, {
        num_produit: data.num_produit,
        design: data.design,
        prix: parseFloat(data.prix),
        quantite: parseInt(data.quantite),
      });
      showToast('Modification réussie', 'success');
      setEditTarget(null);
      onRefresh();
    } catch {
      showToast('Opération échouée', 'error');
    } finally {
      setEditLoading(false);
    }
  };

  // ─── Delete ───────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await deleteVente(deleteTarget.id);
      showToast('Suppression réussie', 'success');
      setDeleteTarget(null);
      onRefresh();
    } catch {
      showToast('Opération échouée', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  // ─── Loading state ────────────────────────────────────
  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80 }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>Chargement des ventes...</p>
        </div>
      </div>
    );
  }

  if (ventes.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 80, color: 'rgba(255,255,255,0.25)' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
        <p style={{ fontSize: 15 }}>Aucune vente enregistrée</p>
        <p style={{ fontSize: 13, marginTop: 4 }}>Commencez par ajouter une vente</p>
      </div>
    );
  }

  return (
    <>
      {/* TABLE */}
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>N° Produit</th>
              <th>Désignation</th>
              <th>Prix Unit.</th>
              <th>Quantité</th>
              <th>Montant</th>
              <th style={{ textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ventes.map((v) => (
              <tr key={v.id}>
                <td>
                  <span className="badge badge-white">{v.num_produit}</span>
                </td>
                <td style={{ color: '#ffffff', fontWeight: 500 }}>{v.design}</td>
                <td>{parseFloat(String(v.prix)).toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })}</td>
                <td>{v.quantite}</td>
                <td style={{ fontWeight: 600, color: '#ffffff' }}>
                  {parseFloat(String(v.montant)).toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                    <button className="btn-edit" onClick={() => setEditTarget(v)}>
                      <Pencil size={13} /> Modifier
                    </button>
                    <button className="btn-danger" onClick={() => setDeleteTarget(v)}>
                      <Trash2 size={13} /> Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* EDIT MODAL */}
      {editTarget && (
        <div className="modal-overlay" onClick={() => !editLoading && setEditTarget(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#ffffff' }}>Modifier la Vente</h2>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{editTarget.design}</p>
              </div>
              <button onClick={() => setEditTarget(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', display: 'flex' }}>
                <X size={20} />
              </button>
            </div>
            <SaleForm
              onSubmit={handleEdit}
              isLoading={editLoading}
              submitLabel="Sauvegarder"
              defaultValues={{
                num_produit: editTarget.num_produit,
                design: editTarget.design,
                prix: String(editTarget.prix),
                quantite: String(editTarget.quantite),
              }}
            />
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => !deleteLoading && setDeleteTarget(null)}>
          <div className="modal-box" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{
                width: 52, height: 52,
                background: 'rgba(220,38,38,0.1)',
                border: '1px solid rgba(220,38,38,0.25)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                <AlertTriangle size={24} color="#f87171" />
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: '#ffffff', marginBottom: 8 }}>Confirmer la suppression</h2>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>
                Êtes-vous sûr de vouloir supprimer la vente de<br />
                <strong style={{ color: '#ffffff' }}>{deleteTarget.design}</strong> ?<br />
                Cette action est irréversible.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-ghost" onClick={() => setDeleteTarget(null)} disabled={deleteLoading} style={{ flex: 1, justifyContent: 'center' }}>
                Annuler
              </button>
              <button
                className="btn-danger"
                onClick={handleDelete}
                disabled={deleteLoading}
                style={{ flex: 1, justifyContent: 'center', padding: '10px' }}
              >
                {deleteLoading
                  ? <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />Suppression...</>
                  : <><Trash2 size={14} />Supprimer</>
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
