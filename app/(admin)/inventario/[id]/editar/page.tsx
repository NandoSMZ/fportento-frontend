'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productsApi, categoriesApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function EditarProductoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: '',
    unit: 'UNIDAD',
    price: '',
    stock: '',
    minStock: '',
    categoryId: '',
  });
  const [error, setError] = useState('');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsApi.getOne(id).then((r) => r.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data),
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        unit: product.unit,
        price: String(product.price),
        stock: String(product.stock),
        minStock: String(product.minStock),
        categoryId: product.categoryId,
      });
    }
  }, [product]);

  const mutation = useMutation({
    mutationFn: () =>
      productsApi.update(id, {
        name: form.name,
        unit: form.unit,
        price: parseInt(form.price),
        stock: parseFloat(form.stock),
        minStock: parseFloat(form.minStock),
        categoryId: form.categoryId,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['product', id] });
      router.push('/inventario');
    },
    onError: (err: any) => {
      setError(err.response?.data?.message ?? 'Error al actualizar el producto');
    },
  });

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 rounded-full border-2 border-[var(--accent-primary)] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/inventario">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Editar producto</h1>
          <p className="text-sm text-[var(--text-secondary)] mono mt-0.5 font-mono">
            {product?.barcode}
          </p>
        </div>
      </div>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); setError(''); mutation.mutate(); }} className="space-y-5">
          <Input
            id="name"
            label="Nombre del producto *"
            value={form.name}
            onChange={set('name')}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Unidad</label>
              <select
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                value={form.unit}
                onChange={set('unit')}
              >
                {['UNIDAD', 'LIBRA', 'METRO', 'CAJA', 'ROLLO', 'BOLSA', 'PAQUETE', 'JUEGO'].map(
                  (u) => <option key={u} value={u}>{u}</option>,
                )}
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
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Input id="price" label="Precio (COP)" type="number" min="0" value={form.price} onChange={set('price')} />
            <Input id="stock" label="Stock actual" type="number" min="0" step="0.001" value={form.stock} onChange={set('stock')} />
            <Input id="minStock" label="Stock mínimo" type="number" min="0" step="0.001" value={form.minStock} onChange={set('minStock')} />
          </div>

          {error && (
            <div className="rounded-lg border border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/10 px-3 py-2">
              <p className="text-sm text-[var(--accent-danger)]">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Link href="/inventario" className="flex-1">
              <Button variant="outline" className="w-full" type="button">Cancelar</Button>
            </Link>
            <Button type="submit" className="flex-1" loading={mutation.isPending}>
              Guardar cambios
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
