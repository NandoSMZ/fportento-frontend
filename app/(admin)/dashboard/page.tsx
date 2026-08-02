'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Package, ShoppingCart, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { productsApi, salesApi } from '@/lib/api';
import { formatCOP } from '@/lib/utils';

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function DashboardPage() {
  const today = todayString();

  const { data: productStats, isLoading: loadingProducts } = useQuery({
    queryKey: ['products', 'stats'],
    queryFn: () => productsApi.getStats().then((r) => r.data),
  });

  const { data: salesStats, isLoading: loadingSales } = useQuery({
    queryKey: ['sales', 'stats', today],
    queryFn: () => salesApi.getStats(today).then((r) => r.data),
  });

  const lowStockProducts = productStats?.lowStockProducts ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Dashboard</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Resumen del sistema de inventario y facturación
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Package className="h-5 w-5" />}
          label="Productos"
          value={loadingProducts ? '...' : String(productStats?.totalProducts ?? 0)}
          color="text-[var(--accent-primary)]"
          bg="bg-[var(--accent-primary)]/10"
        />
        <StatCard
          icon={<ShoppingCart className="h-5 w-5" />}
          label="Ventas hoy"
          value={loadingSales ? '...' : String(salesStats?.salesToday ?? 0)}
          color="text-[var(--accent-secondary)]"
          bg="bg-[var(--accent-secondary)]/10"
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5" />}
          label="Total hoy"
          value={loadingSales ? '...' : formatCOP(salesStats?.totalToday ?? 0)}
          color="text-[var(--accent-secondary)]"
          bg="bg-[var(--accent-secondary)]/10"
        />
        <Link href="/inventario?lowStock=true" className="block">
          <StatCard
            icon={<AlertTriangle className="h-5 w-5" />}
            label="Stock bajo"
            value={loadingProducts ? '...' : String(productStats?.lowStockCount ?? 0)}
            color="text-[var(--accent-danger)]"
            bg="bg-[var(--accent-danger)]/10"
            clickable
          />
        </Link>
      </div>

      {lowStockProducts.length > 0 && (
        <Card className="border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/5 p-0 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--accent-danger)]/20">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[var(--accent-danger)] shrink-0" />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {lowStockProducts.length} producto{lowStockProducts.length > 1 ? 's' : ''} con stock bajo o agotado
              </p>
            </div>
            <Link
              href="/inventario?lowStock=true"
              className="flex items-center gap-1 text-xs text-[var(--accent-primary)] hover:underline"
            >
              Ver todos <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="divide-y divide-[var(--accent-danger)]/10">
            {lowStockProducts.slice(0, 8).map((p) => (
              <li key={p.id}>
                <Link
                  href={`/inventario/${p.id}/editar`}
                  className="flex items-center justify-between px-4 py-2.5 hover:bg-[var(--accent-danger)]/10 transition-colors group"
                >
                  <span className="text-sm text-[var(--text-primary)] group-hover:text-[var(--text-primary)] truncate pr-4">
                    {p.name}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-[var(--text-secondary)]">
                      mín: {p.minStock}
                    </span>
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        p.stock === 0 ? 'text-[var(--accent-danger)]' : 'text-orange-400'
                      }`}
                    >
                      {p.stock === 0 ? 'Sin stock' : p.stock}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-colors" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {lowStockProducts.length > 8 && (
            <div className="px-4 py-2 border-t border-[var(--accent-danger)]/20">
              <Link
                href="/inventario?lowStock=true"
                className="text-xs text-[var(--accent-primary)] hover:underline"
              >
                +{lowStockProducts.length - 8} más → Ver inventario completo
              </Link>
            </div>
          )}
        </Card>
      )}

      <Card>
        <p className="text-sm font-medium text-[var(--text-primary)]">Sistema activo</p>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Usa el menú lateral para navegar entre módulos. Comienza en Facturación para registrar ventas.
        </p>
      </Card>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  bg,
  clickable,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  bg: string;
  clickable?: boolean;
}) {
  return (
    <Card className={`flex items-center gap-3 p-4 ${clickable ? 'hover:border-[var(--accent-danger)]/50 transition-colors cursor-pointer' : ''}`}>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg} ${color}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-[var(--text-secondary)] truncate">{label}</p>
        <p className="text-xl font-semibold text-[var(--text-primary)] truncate">{value}</p>
      </div>
    </Card>
  );
}
