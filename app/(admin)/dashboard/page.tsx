'use client';

import { useQuery } from '@tanstack/react-query';
import { Package, ShoppingCart, TrendingUp, AlertTriangle } from 'lucide-react';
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
        <StatCard
          icon={<AlertTriangle className="h-5 w-5" />}
          label="Stock bajo"
          value={loadingProducts ? '...' : String(productStats?.lowStockCount ?? 0)}
          color="text-[var(--accent-danger)]"
          bg="bg-[var(--accent-danger)]/10"
        />
      </div>

      {productStats?.lowStockCount && productStats.lowStockCount > 0 ? (
        <Card className="border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/5 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-[var(--accent-danger)] shrink-0" />
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {productStats.lowStockCount} producto{productStats.lowStockCount > 1 ? 's' : ''} con stock bajo
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Revisa el inventario para reponer los productos críticos.
            </p>
          </div>
        </Card>
      ) : null}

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
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  bg: string;
}) {
  return (
    <Card className="flex items-center gap-3 p-4">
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
