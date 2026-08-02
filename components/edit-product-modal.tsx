'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi, type Product, type Category } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';

const UNITS = ['UNIDAD', 'LIBRA', 'METRO', 'CAJA', 'ROLLO', 'BOLSA', 'PAQUETE', 'JUEGO'];

interface EditProductModalProps {
  product: Product;
  categories: Category[];
  onClose: () => void;
}

export function EditProductModal({ product, categories, onClose }: EditProductModalProps) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: product.name,
    unit: product.unit,
    price: String(product.price),
    stock: String(product.stock),
    minStock: String(product.minStock),
    categoryId: product.categoryId,
  });
  const [error, setError] = useState('');

  // Cerrar con ESC
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Bloquear scroll del body
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const mutation = useMutation({
    mutationFn: () =>
      productsApi.update(product.id, {
        name: form.name,
        unit: form.unit,
        price: parseInt(form.price),
        stock: parseFloat(form.stock),
        minStock: parseFloat(form.minStock),
        categoryId: form.categoryId,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      onClose();
    },
    onError: (err: any) => {
      setError(err.response?.data?.message ?? 'Error al actualizar el producto');
    },
  });

  const set =
    (key: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      {/* Panel — bottom sheet en mobile, modal centrado en desktop */}
      <div className="relative w-full md:w-[520px] max-h-[90dvh] overflow-y-auto rounded-t-2xl md:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-2xl">
        {/* Drag indicator (mobile) */}
        <div className="md:hidden flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-[var(--border)]" />
        </div>

        {/* Header */}
        <div className="sticky top-0 bg-[var(--bg-surface)] px-5 py-3 border-b border-[var(--border)] flex items-center justify-between z-10">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Editar producto
            </h2>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-0.5">
              {product.barcode}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError('');
            mutation.mutate();
          }}
          className="p-5 space-y-4"
        >
          <Input
            id="name"
            label="Nombre *"
            value={form.name}
            onChange={set('name')}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Unidad</label>
              <select
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                value={form.unit}
                onChange={set('unit')}
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Categoría</label>
              <select
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                value={form.categoryId}
                onChange={set('categoryId')}
              >
                <option value="">Seleccionar...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              id="price"
              label="Precio (COP)"
              type="number"
              min="0"
              value={form.price}
              onChange={set('price')}
            />
            <Input
              id="stock"
              label="Stock actual"
              type="number"
              min="0"
              step="0.001"
              value={form.stock}
              onChange={set('stock')}
            />
            <Input
              id="minStock"
              label="Stock mín."
              type="number"
              min="0"
              step="0.001"
              value={form.minStock}
              onChange={set('minStock')}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/10 px-3 py-2">
              <p className="text-sm text-[var(--accent-danger)]">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button
              variant="outline"
              type="button"
              className="flex-1"
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" loading={mutation.isPending}>
              Guardar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
