'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { RotateCcw, Save, Calculator } from 'lucide-react';

const venteSchema = z.object({
  num_produit: z.string().min(1, 'Le numéro produit est requis').max(50),
  design: z.string().min(1, 'La désignation est requise').max(100),
  prix: z.string().min(1, 'Le prix est requis').refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'Prix invalide'),
  quantite: z.string().min(1, 'La quantité est requise').refine((v) => !isNaN(Number(v)) && Number(v) > 0 && Number.isInteger(Number(v)), 'Quantité invalide'),
});

export type VenteFormData = z.infer<typeof venteSchema>;

interface SaleFormProps {
  onSubmit: (data: VenteFormData) => Promise<void>;
  defaultValues?: Partial<VenteFormData>;
  isLoading?: boolean;
  submitLabel?: string;
}

export default function SaleForm({ onSubmit, defaultValues, isLoading, submitLabel = 'Enregistrer la Vente' }: SaleFormProps) {
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<VenteFormData>({
    resolver: zodResolver(venteSchema),
    defaultValues: {
      num_produit: '',
      design: '',
      prix: '',
      quantite: '',
      ...defaultValues,
    },
  });

  const prix = watch('prix');
  const quantite = watch('quantite');

  const montant = React.useMemo(() => {
    const p = parseFloat(prix);
    const q = parseInt(quantite);
    if (!isNaN(p) && !isNaN(q) && p > 0 && q > 0) return (p * q).toFixed(2);
    return '0.00';
  }, [prix, quantite]);

  const handleReset = () => reset({ num_produit: '', design: '', prix: '', quantite: '' });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Numéro produit */}
        <div>
          <label className="form-label">Numéro de Produit</label>
          <input
            {...register('num_produit')}
            className="input-dark"
            placeholder="ex: PRD-001"
          />
          {errors.num_produit && <p className="form-error">{errors.num_produit.message}</p>}
        </div>

        {/* Désignation */}
        <div>
          <label className="form-label">Désignation</label>
          <input
            {...register('design')}
            className="input-dark"
            placeholder="ex: Laptop Dell XPS 15"
          />
          {errors.design && <p className="form-error">{errors.design.message}</p>}
        </div>

        {/* Prix unitaire */}
        <div>
          <label className="form-label">Prix Unitaire (Ar)</label>
          <input
            {...register('prix')}
            type="number"
            step="0.01"
            min="0"
            className="input-dark"
            placeholder="0.00"
          />
          {errors.prix && <p className="form-error">{errors.prix.message}</p>}
        </div>

        {/* Quantité */}
        <div>
          <label className="form-label">Quantité</label>
          <input
            {...register('quantite')}
            type="number"
            step="1"
            min="1"
            className="input-dark"
            placeholder="0"
          />
          {errors.quantite && <p className="form-error">{errors.quantite.message}</p>}
        </div>
      </div>

      {/* Montant calculé automatiquement */}
      <div style={{
        marginTop: 20,
        padding: '16px 20px',
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 12,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Calculator size={18} color="rgba(255,255,255,0.4)" />
          <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)' }}>Montant Total</span>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>(calculé automatiquement)</span>
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          {parseFloat(montant).toLocaleString('fr-FR', { style: 'currency', currency: 'MGA' })}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        <button type="submit" className="btn-primary" disabled={isLoading} style={{ flex: 1, justifyContent: 'center', padding: '12px' }}>
          {isLoading
            ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />Enregistrement...</>
            : <><Save size={16} />{submitLabel}</>
          }
        </button>
        <button type="button" onClick={handleReset} className="btn-ghost" style={{ padding: '12px 20px' }}>
          <RotateCcw size={16} />
          Réinitialiser
        </button>
      </div>
    </form>
  );
}
