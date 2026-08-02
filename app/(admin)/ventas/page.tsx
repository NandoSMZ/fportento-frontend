'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { salesApi } from '@/lib/api';
import { formatCOP } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TicketPrint } from '@/components/ticket-print';
import { Receipt, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 20;

type Preset = 'today' | '7d' | '30d' | 'custom';

const PRESETS: { label: string; value: Preset }[] = [
  { label: 'Hoy', value: 'today' },
  { label: 'Últimos 7 días', value: '7d' },
  { label: 'Últimos 30 días', value: '30d' },
  { label: 'Personalizado', value: 'custom' },
];

function getDateRange(preset: Preset, customFrom: string, customTo: string) {
  const todayStr = new Date().toISOString().slice(0, 10);
  if (preset === 'today') return { from: todayStr, to: todayStr };
  if (preset === '7d') {
    const d = new Date(); d.setDate(d.getDate() - 6);
    return { from: d.toISOString().slice(0, 10), to: todayStr };
  }
  if (preset === '30d') {
    const d = new Date(); d.setDate(d.getDate() - 29);
    return { from: d.toISOString().slice(0, 10), to: todayStr };
  }
  return { from: customFrom, to: customTo };
}

export default function VentasPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [preset, setPreset] = useState<Preset>('today');
  const [customFrom, setCustomFrom] = useState(today);
  const [customTo, setCustomTo] = useState(today);
  const [page, setPage] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { from, to } = getDateRange(preset, customFrom, customTo);

  const { data, isLoading } = useQuery({
    queryKey: ['sales', from, to, page],
    queryFn: () =>
      salesApi
        .getAll({ from, to, take: PAGE_SIZE, skip: page * PAGE_SIZE })
        .then((r) => r.data),
  });

  const sales = data?.sales ?? [];
  const total = data?.total ?? 0;
  const grandTotal = sales.reduce((s, sale) => s + sale.total, 0);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Historial de ventas</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Consulta y arqueo de caja por fecha
        </p>
      </div>

      {/* Filters */}
      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2 items-center">
          {PRESETS.map((p) => (
            <button
              key={p.value}
              onClick={() => { setPreset(p.value); setPage(0); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                preset === p.value
                  ? 'bg-[var(--accent-primary)] text-[#0F1115]'
                  : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50'
              }`}
            >
              {p.label}
            </button>
          ))}
          {sales.length > 0 && (
            <div className="ml-auto text-right">
              <p className="text-xs text-[var(--text-secondary)]">{total} venta{total !== 1 ? 's' : ''}</p>
              <p className="text-lg font-bold text-[var(--accent-primary)]">{formatCOP(grandTotal)}</p>
            </div>
          )}
        </div>
        {preset === 'custom' && (
          <div className="flex flex-wrap gap-4 items-end pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Desde</label>
              <input
                type="date"
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                value={customFrom}
                onChange={(e) => { setCustomFrom(e.target.value); setPage(0); }}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Hasta</label>
              <input
                type="date"
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                value={customTo}
                onChange={(e) => { setCustomTo(e.target.value); setPage(0); }}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Sales list */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="h-7 w-7 rounded-full border-2 border-[var(--accent-primary)] border-t-transparent animate-spin" />
        </div>
      ) : sales.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-[var(--text-secondary)]">
          <Receipt className="h-12 w-12 mb-3 opacity-30" />
          <p className="text-sm">No hay ventas en este período</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sales.map((sale) => (
            <div
              key={sale.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden"
            >
              <button
                className="w-full flex items-center gap-4 px-4 py-3 hover:bg-[var(--bg-elevated)] transition-colors text-left"
                onClick={() => setExpandedId(expandedId === sale.id ? null : sale.id)}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-primary)]/10">
                  <Receipt className="h-4 w-4 text-[var(--accent-primary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Factura #{sale.invoiceNumber}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {new Date(sale.createdAt).toLocaleString('es-CO')} · {sale.soldBy}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold text-[var(--text-primary)]">{formatCOP(sale.total)}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {sale.items?.length ?? 0} ítem{(sale.items?.length ?? 0) !== 1 ? 's' : ''}
                  </p>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform ${
                    expandedId === sale.id ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {expandedId === sale.id && sale.items && (
                <div className="border-t border-[var(--border)] bg-[var(--bg-base)] px-4 py-3 space-y-3">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-[var(--text-secondary)]">
                        <th className="text-left pb-2">Producto</th>
                        <th className="text-right pb-2">Cant.</th>
                        <th className="text-right pb-2">Precio</th>
                        <th className="text-right pb-2">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sale.items.map((item) => (
                        <tr key={item.id} className="border-t border-[var(--border)]">
                          <td className="py-1.5 text-[var(--text-primary)]">
                            {item.product?.name ?? 'Producto eliminado'}
                          </td>
                          <td className="py-1.5 text-right text-[var(--text-secondary)]">{item.quantity}</td>
                          <td className="py-1.5 text-right text-[var(--text-secondary)]">{formatCOP(item.unitPrice)}</td>
                          <td className="py-1.5 text-right text-[var(--text-primary)] font-medium">{formatCOP(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="pt-1">
                    <TicketPrint sale={sale} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-[var(--text-secondary)]">
          <p>{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} de {total}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
