'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { productsApi, categoriesApi, type Product } from '@/lib/api';
import { formatCOP } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EditProductModal } from '@/components/edit-product-modal';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  Package,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const PAGE_SIZE = 20;

export default function InventarioPage() {
  const qc = useQueryClient();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [lowStock, setLowStock] = useState(searchParams.get('lowStock') === 'true');
  const [page, setPage] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    setLowStock(searchParams.get('lowStock') === 'true');
  }, [searchParams]);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', search, categoryId, lowStock, page],
    queryFn: () =>
      productsApi
        .getAll({
          search: search || undefined,
          categoryId: categoryId || undefined,
          lowStock: lowStock || undefined,
          take: PAGE_SIZE,
          skip: page * PAGE_SIZE,
        })
        .then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      setDeletingId(null);
    },
  });

  const handleDelete = (product: Product) => {
    if (!confirm(`¿Eliminar "${product.name}"?`)) return;
    setDeletingId(product.id);
    deleteMutation.mutate(product.id);
  };

  const products = data?.products ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Inventario</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            {total} producto{total !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/inventario/crear">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nuevo producto</span>
            <span className="sm:hidden">Nuevo</span>
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] pl-9 pr-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            placeholder="Buscar por nombre..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <select
          className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(0);
          }}
        >
          <option value="">Todas las categorías</option>
          {categoriesData?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            const next = !lowStock;
            setLowStock(next);
            setPage(0);
            const params = new URLSearchParams(searchParams.toString());
            if (next) params.set('lowStock', 'true');
            else params.delete('lowStock');
            router.replace(`/inventario?${params.toString()}`);
          }}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
            lowStock
              ? 'border-[var(--accent-danger)] bg-[var(--accent-danger)]/10 text-[var(--accent-danger)]'
              : 'border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-danger)]/50'
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          Stock bajo
        </button>
      </Card>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3 text-[var(--text-secondary)]">
            <div className="h-8 w-8 rounded-full border-2 border-[var(--accent-primary)] border-t-transparent animate-spin" />
            <p className="text-sm">Cargando inventario...</p>
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-[var(--text-secondary)]">
          <Package className="h-12 w-12 mb-3 opacity-30" />
          <p className="text-sm">No se encontraron productos</p>
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="md:hidden space-y-2">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                deleting={deletingId === product.id}
                onEdit={() => setEditingProduct(product)}
                onDelete={() => handleDelete(product)}
              />
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block rounded-xl border border-[var(--border)] overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
                  <th className="text-left px-4 py-3 font-medium text-[var(--text-secondary)]">Código</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--text-secondary)]">Nombre</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--text-secondary)]">Categoría</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--text-secondary)]">Unidad</th>
                  <th className="text-right px-4 py-3 font-medium text-[var(--text-secondary)]">Precio</th>
                  <th className="text-right px-4 py-3 font-medium text-[var(--text-secondary)]">Stock</th>
                  <th className="text-center px-4 py-3 font-medium text-[var(--text-secondary)]">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, idx) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    isEven={idx % 2 === 0}
                    deleting={deletingId === product.id}
                    onEdit={() => setEditingProduct(product)}
                    onDelete={() => handleDelete(product)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-[var(--text-secondary)]">
          <p>
            {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} de {total}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editingProduct && categoriesData && (
        <EditProductModal
          product={editingProduct}
          categories={categoriesData}
          onClose={() => setEditingProduct(null)}
        />
      )}
    </div>
  );
}

/* ─── Mobile card ─────────────────────────────────────────────────────────── */

function ProductCard({
  product,
  deleting,
  onEdit,
  onDelete,
}: {
  product: Product;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const lowStock = Number(product.stock) <= Number(product.minStock);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-[var(--text-primary)]">{product.name}</span>
            {product.barcodeType === 'INTERNAL' && <Badge variant="warning">INT</Badge>}
          </div>
          <p className="text-xs text-[var(--text-secondary)] font-mono mt-0.5">{product.barcode}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {product.category?.name ?? '—'} · {product.unit}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--accent-primary)] transition-colors"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            disabled={deleting}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--accent-danger)] transition-colors disabled:opacity-40"
          >
            {deleting ? (
              <div className="h-4 w-4 rounded-full border-2 border-[var(--accent-danger)] border-t-transparent animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)]">
        <span className="text-sm font-semibold text-[var(--text-primary)]">
          {formatCOP(product.price)}
        </span>
        <div className="flex items-center gap-1.5">
          {lowStock && <AlertTriangle className="h-3.5 w-3.5 text-[var(--accent-danger)]" />}
          <span
            className={
              lowStock
                ? 'text-sm font-semibold text-[var(--accent-danger)]'
                : 'text-sm text-[var(--text-secondary)]'
            }
          >
            Stock: {Number(product.stock)}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── Desktop row ─────────────────────────────────────────────────────────── */

function ProductRow({
  product,
  isEven,
  deleting,
  onEdit,
  onDelete,
}: {
  product: Product;
  isEven: boolean;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const lowStock = Number(product.stock) <= Number(product.minStock);

  return (
    <tr
      className={`border-b border-[var(--border)] transition-colors hover:bg-[var(--bg-elevated)] ${
        isEven ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-base)]'
      }`}
    >
      <td className="px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-1.5">
          {product.barcode}
          {product.barcodeType === 'INTERNAL' && <Badge variant="warning">INT</Badge>}
        </div>
      </td>
      <td className="px-4 py-3 font-medium text-[var(--text-primary)]">{product.name}</td>
      <td className="px-4 py-3 text-[var(--text-secondary)]">{product.category?.name ?? '—'}</td>
      <td className="px-4 py-3 text-[var(--text-secondary)]">{product.unit}</td>
      <td className="px-4 py-3 text-right font-medium text-[var(--text-primary)]">
        {formatCOP(product.price)}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1.5">
          {lowStock && <AlertTriangle className="h-3.5 w-3.5 text-[var(--accent-danger)]" />}
          <span className={lowStock ? 'text-[var(--accent-danger)] font-semibold' : 'text-[var(--text-primary)]'}>
            {Number(product.stock)}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-center gap-2">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-[var(--accent-danger)] hover:text-[var(--accent-danger)]"
            onClick={onDelete}
            loading={deleting}
          >
            {!deleting && <Trash2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </td>
    </tr>
  );
}
