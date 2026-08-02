'use client';

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productsApi, salesApi, type Product, type Sale } from '@/lib/api';
import { formatCOP } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TicketPrint } from '@/components/ticket-print';
import {
  Scan,
  Trash2,
  ShoppingCart,
  CheckCircle,
  Plus,
  Minus,
} from 'lucide-react';

interface CartItem {
  product: Product;
  quantity: number;
}

export default function FacturacionPage() {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [scanError, setScanError] = useState('');
  const [success, setSuccess] = useState<Sale | null>(null);

  // Search suggestions
  const { data: searchData } = useQuery({
    queryKey: ['products-search', query],
    queryFn: () =>
      productsApi.getAll({ search: query.trim(), take: 8 }).then((r) => r.data),
    enabled: query.trim().length >= 1,
    staleTime: 10_000,
  });
  const suggestions = searchData?.products ?? [];

  // Keep focus on input when cart is open and dropdown is closed
  useEffect(() => {
    const interval = setInterval(() => {
      if (
        document.activeElement !== inputRef.current &&
        !success &&
        !showDropdown
      ) {
        inputRef.current?.focus();
      }
    }, 500);
    return () => clearInterval(interval);
  }, [success, showDropdown]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const scanMutation = useMutation({
    mutationFn: (code: string) => productsApi.getByBarcode(code).then((r) => r.data),
    onSuccess: (product) => {
      setScanError('');
      addToCart(product);
      setQuery('');
      setShowDropdown(false);
    },
    onError: () => {
      setScanError(`Código no encontrado: ${query}`);
      setQuery('');
      setShowDropdown(false);
    },
  });

  const saleMutation = useMutation({
    mutationFn: () =>
      salesApi.create({
        items: cart.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
      }),
    onSuccess: (res) => {
      setSuccess(res.data);
      setCart([]);
      qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err: any) => {
      setScanError(err.response?.data?.message ?? 'Error al procesar la venta');
    },
  });

  const addToCart = (product: Product) => {
    setScanError('');
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleSelectSuggestion = (product: Product) => {
    addToCart(product);
    setQuery('');
    setShowDropdown(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: Math.max(0, i.quantity + delta) }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const total = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setScanError('');
    setShowDropdown(false);
    scanMutation.mutate(query.trim());
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--accent-secondary)]/20">
          <CheckCircle className="h-10 w-10 text-[var(--accent-secondary)]" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-[var(--text-primary)]">¡Venta realizada!</h2>
          <p className="text-[var(--text-secondary)] mt-1">
            Factura N.° <span className="font-mono font-semibold text-[var(--accent-primary)]">#{success.invoiceNumber}</span>
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => { setSuccess(null); setTimeout(() => inputRef.current?.focus(), 100); }}>
            Nueva venta
          </Button>
          <TicketPrint sale={success} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Left — Scanner + Cart */}
      <div className="lg:col-span-3 space-y-4">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Facturación</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Escanea, ingresa el código o busca por nombre
          </p>
        </div>

        {/* Scanner input */}
        <Card>
          <form onSubmit={handleScan} className="flex gap-3">
            <div className="relative flex-1">
              <Scan className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--accent-primary)]" />
              <input
                ref={inputRef}
                className="w-full rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--bg-elevated)] pl-9 pr-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                placeholder="Código de barras o nombre del producto..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                  setScanError('');
                }}
                onFocus={() => { if (query.trim().length >= 1) setShowDropdown(true); }}
                autoComplete="off"
                autoFocus
              />
              {/* Suggestions dropdown */}
              {showDropdown && suggestions.length > 0 && (
                <div
                  ref={dropdownRef}
                  className="absolute left-0 right-0 top-full mt-1 z-50 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-xl overflow-hidden"
                >
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-[var(--bg-surface)] transition-colors"
                      onMouseDown={(e) => { e.preventDefault(); handleSelectSuggestion(p); }}
                    >
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt="" className="h-8 w-8 rounded object-cover shrink-0" />
                      ) : (
                        <div className="h-8 w-8 rounded bg-[var(--bg-base)] shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate">{p.name}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {p.barcode} · {formatCOP(p.price)} / {p.unit}
                        </p>
                      </div>
                      <span className={`text-xs shrink-0 ${p.stock > 0 ? 'text-[var(--accent-secondary)]' : 'text-[var(--accent-danger)]'}`}>
                        {p.stock > 0 ? `${p.stock} en stock` : 'Sin stock'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button type="submit" loading={scanMutation.isPending}>
              Agregar
            </Button>
          </form>
          {scanError && (
            <p className="mt-2 text-xs text-[var(--accent-danger)]">{scanError}</p>
          )}
        </Card>

        {/* Cart items */}
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-[var(--text-secondary)] border border-dashed border-[var(--border)] rounded-xl">
            <ShoppingCart className="h-12 w-12 mb-3 opacity-20" />
            <p className="text-sm">El carrito está vacío</p>
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--border)] overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
                  <th className="text-left px-4 py-3 font-medium text-[var(--text-secondary)]">Producto</th>
                  <th className="text-center px-4 py-3 font-medium text-[var(--text-secondary)]">Cantidad</th>
                  <th className="text-right px-4 py-3 font-medium text-[var(--text-secondary)]">Subtotal</th>
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {cart.map((item, idx) => (
                  <tr
                    key={item.product.id}
                    className={`border-b border-[var(--border)] last:border-0 ${
                      idx % 2 === 0 ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-base)]'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--text-primary)]">{item.product.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {formatCOP(item.product.price)} / {item.product.unit}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          className="flex h-6 w-6 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                          onClick={() => updateQty(item.product.id, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-medium text-[var(--text-primary)]">
                          {item.quantity}
                        </span>
                        <button
                          className="flex h-6 w-6 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                          onClick={() => updateQty(item.product.id, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[var(--text-primary)]">
                      {formatCOP(item.product.price * item.quantity)}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        className="text-[var(--text-secondary)] hover:text-[var(--accent-danger)] transition-colors"
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Right — Summary */}
      <div className="lg:col-span-2">
        <Card className="sticky top-20 space-y-4">
          <CardHeader>
            <CardTitle>Resumen de venta</CardTitle>
          </CardHeader>

          <div className="space-y-2">
            {cart.map((item) => (
              <div key={item.product.id} className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)] truncate mr-2">
                  {item.product.name} × {item.quantity}
                </span>
                <span className="text-[var(--text-primary)] shrink-0">
                  {formatCOP(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {cart.length > 0 && (
            <div className="border-t border-[var(--border)] pt-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-[var(--text-primary)]">Total</span>
                <span className="text-xl font-bold text-[var(--accent-primary)]">
                  {formatCOP(total)}
                </span>
              </div>
              <Badge variant="secondary" className="mt-1">
                {cart.reduce((s, i) => s + i.quantity, 0)} ítem{cart.reduce((s, i) => s + i.quantity, 0) !== 1 ? 's' : ''}
              </Badge>
            </div>
          )}

          <Button
            className="w-full"
            size="lg"
            disabled={cart.length === 0}
            loading={saleMutation.isPending}
            onClick={() => {
              if (confirm(`¿Confirmar venta por ${formatCOP(total)}?`)) {
                saleMutation.mutate();
              }
            }}
          >
            <CheckCircle className="h-4 w-4" />
            Confirmar venta
          </Button>

          {cart.length > 0 && (
            <Button
              variant="ghost"
              className="w-full text-[var(--accent-danger)]"
              onClick={() => { if (confirm('¿Limpiar el carrito?')) setCart([]); }}
            >
              Limpiar carrito
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
}
