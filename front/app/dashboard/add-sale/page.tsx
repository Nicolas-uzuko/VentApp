'use client';

import React, { useState } from 'react';
import { PlusCircle, Info } from 'lucide-react';
import SaleForm, { VenteFormData } from '@/components/sale-form';
import { createVente } from '@/lib/api';
import { useToast } from '@/components/toast-provider';

export default function AddSalePage() {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [key, setKey] = useState(0); // Pour reset le formulaire

  const handleSubmit = async (data: VenteFormData) => {
    setIsLoading(true);
    try {
      await createVente({
        num_produit: data.num_produit,
        design: data.design,
        prix: parseFloat(data.prix),
        quantite: parseInt(data.quantite),
      });
      showToast('Insertion réussie — Vente enregistrée avec succès !', 'success');
      setKey((k) => k + 1); // Reset le formulaire
    } catch {
      showToast('Opération échouée — Veuillez réessayer', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{
            width: 38, height: 38,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <PlusCircle size={18} color="#ffffff" />
          </div>
          <h2 className="section-title">Nouvelle Vente</h2>
        </div>
        <p className="section-subtitle" style={{ paddingLeft: 50 }}>
          Enregistrez une nouvelle transaction de vente
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* Formulaire principal */}
        <div style={{
          background: 'rgba(10,10,10,0.85)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 18,
          padding: 32,
        }}>
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#ffffff', marginBottom: 4 }}>
              Informations de la vente
            </h3>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>
              Le montant est calculé automatiquement à partir du prix et de la quantité.
            </p>
          </div>
          <SaleForm key={key} onSubmit={handleSubmit} isLoading={isLoading} />
        </div>

        {/* Conseil */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{
            background: 'rgba(10,10,10,0.85)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 16,
            padding: 22,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <Info size={16} color="rgba(255,255,255,0.4)" />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Instructions</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { step: '1', label: 'Numéro de produit', desc: 'Identifiant unique du produit (ex: PRD-001)' },
                { step: '2', label: 'Désignation', desc: 'Nom complet ou description du produit' },
                { step: '3', label: 'Prix unitaire', desc: 'Prix d\'une unité en euros' },
                { step: '4', label: 'Quantité', desc: 'Nombre d\'unités vendues (entier)' },
                { step: '5', label: 'Montant', desc: 'Calculé automatiquement : Prix × Quantité' },
              ].map(({ step, label, desc }) => (
                <div key={step} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 22, height: 22, flexShrink: 0,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.5)',
                  }}>{step}</div>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', marginBottom: 2 }}>{label}</p>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', lineHeight: 1.4 }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Raccourci vers la liste */}
          <div style={{
            background: 'rgba(10,10,10,0.85)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 16,
            padding: 22,
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>📊</div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>
              Après l&apos;enregistrement, retrouvez toutes vos ventes dans la liste et les analyses dans le tableau de bord.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
