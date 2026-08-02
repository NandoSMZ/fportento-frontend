'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productsApi, categoriesApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Barcode } from 'lucide-react';
import Link from 'next/link';

export default function CrearProductoPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    barcode: '',
    name: '',
    unit: 'UNIDAD',
    price: '',
    stock: '',
    minStock: '2',
    categoryId: '',
  });
  const [error, setError] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data),
  });

  const mutation = useMutation({
    mutationFn: () =>
      productsApi.create({
        barcode: form.barcode || undefined,
        name: form.name,
        unit: form.unit,
        price: parseInt(form.price),
        stock: parseFloat(form.stock) || 0,
        minStock: parseFloat(form.minStock) || 0,
        categoryId: form.categoryId,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      router.push('/inventario');
    },
    onError: (err: any) => {
      setError(err.response?.data?.message ?? 'Error al crear el producto');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.price || !form.categoryId) {
      setError('Nombre, precio y categoría son obligatorios');
      return;
    }
    mutation.mutate();
  };

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/inventario">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Nuevo producto</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Deja el código vacío para generar uno automáticamente
          </p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Barcode */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[var(--text-secondary)]">
              Código de barras
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] pl-9 pr-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] font-mono"
                  placeholder="Escanear o dejar vacío para auto-generar"
                  value={form.barcode}
                  onChange={set('barcode')}
                />
              </div>
              {!form.barcode && (
                <Badge variant="warning" className="self-center px-3 py-1.5">
                  Auto-INT
                </Badge>
              )}
            </div>
          </div>

          <Input
            id="name"
            label="Nombre del producto *"
            placeholder="Ej: CLAVO LISO 2&quot;"
            value={form.name}
            onChange={set('name')}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">
                Unidad *
              </label>
              <select
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                value={form.unit}
                onChange={set('unit')}
                required
              >
                {['UNIDAD', 'LIBRA', 'METRO', 'CAJA', 'ROLLO', 'BOLSA', 'PAQUETE', 'JUEGO'].map(
                  (u) => <option key={u} value={u}>{u}</option>,
                )}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">
                Categoría *
              </label>
              <select
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                value={form.categoryId}
                onChange={set('categoryId')}
                required
              >
                <option value="">Seleccionar...</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Input
              id="price"
              label="Precio (COP) *"
              type="number"
              min="0"
              placeholder="12000"
              value={form.price}
              onChange={set('price')}
              required
            />
            <Input
              id="stock"
              label="Stock inicial"
              type="number"
              min="0"
              step="0.001"
              placeholder="0"
              value={form.stock}
              onChange={set('stock')}
            />
            <Input
              id="minStock"
              label="Stock mínimo"
              type="number"
              min="0"
              step="0.001"
              placeholder="2"
              value={form.minStock}
              onChange={set('minStock')}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/10 px-3 py-2">
              <p className="text-sm text-[var(--accent-danger)]">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Link href="/inventario" className="flex-1">
              <Button variant="outline" className="w-full" type="button">
                Cancelar
              </Button>
            </Link>
            <Button type="submit" className="flex-1" loading={mutation.isPending}>
              Crear producto
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
