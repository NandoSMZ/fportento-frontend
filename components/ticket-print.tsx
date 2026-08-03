'use client';

import { useRef } from 'react';
import { type Sale } from '@/lib/api';
import { formatCOP } from '@/lib/utils';

interface TicketPrintProps {
  sale: Sale;
}

export function TicketPrint({ sale }: TicketPrintProps) {
  const ticketRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const ticket = ticketRef.current;
    if (!ticket) return;

    const printWindow = window.open('', '_blank', 'width=320,height=600');
    if (!printWindow) return;

    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Factura #${sale.invoiceNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Courier New', Courier, monospace;
      font-size: 14px;
      font-weight: bold;
      line-height: 1.4;
      color: #000;
      background: #fff;
      width: 80mm;
      padding: 5mm 4mm;
    }
    .center { text-align: center; }
    .right  { text-align: right; }
    .bold   { font-weight: bold; }
    .divider {
      border-top: 1px dashed #000;
      margin: 6px 0;
    }
    .header-name {
      font-size: 20px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .header-sub {
      font-size: 13px;
      margin-top: 3px;
    }
    .invoice-num {
      font-size: 16px;
      font-weight: bold;
      margin: 7px 0 3px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 5px 0;
    }
    th {
      font-size: 12px;
      text-transform: uppercase;
      border-bottom: 1px solid #000;
      padding-bottom: 4px;
    }
    td {
      padding: 3px 0;
      font-size: 13px;
      vertical-align: top;
    }
    .td-name  { width: 52%; word-break: break-word; }
    .td-qty   { width: 10%; text-align: center; }
    .td-price { width: 19%; text-align: right; }
    .td-sub   { width: 19%; text-align: right; }
    .total-row {
      font-size: 17px;
      font-weight: bold;
      border-top: 1px solid #000;
      padding-top: 5px;
      margin-top: 5px;
    }
    .footer {
      font-size: 13px;
      margin-top: 10px;
    }
    .barcode-area {
      margin: 10px 0 5px;
      letter-spacing: 3px;
      font-size: 13px;
    }
    @media print {
      body { width: 80mm; margin: 0; padding: 5mm 4mm; }
      @page { size: 80mm auto; margin: 0; }
    }
  </style>
</head>
<body>
  ${ticket.innerHTML}
  <script>
    window.onload = function() {
      window.print();
      window.onafterprint = function() { window.close(); };
    };
  <\/script>
</body>
</html>`);
    printWindow.document.close();
  };

  const date = new Date(sale.createdAt);
  const dateStr = date.toLocaleDateString('es-CO', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('es-CO', {
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <>
      {/* Hidden ticket template — not visible on screen */}
      <div style={{ display: 'none' }}>
        <div ref={ticketRef}>
          <div className="center">
            <div className="header-name">Ferretería El Portento</div>
            <div className="header-sub">NIT: 29180186-8</div>
            <div className="header-sub">Tel: +57 311 777 9026</div>
          </div>

          <div className="divider" />

          <div className="center">
            <div className="invoice-num">FACTURA #{sale.invoiceNumber}</div>
            <div style={{ fontSize: '13px' }}>{dateStr} {timeStr}</div>
            <div style={{ fontSize: '13px' }}>Atendido por: Ferreteria El Portento</div>
          </div>

          <div className="divider" />

          <table>
            <thead>
              <tr>
                <th className="td-name" style={{ textAlign: 'left' }}>Producto</th>
                <th className="td-qty">Cant</th>
                <th className="td-price">Precio</th>
                <th className="td-sub">Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item) => (
                <tr key={item.id}>
                  <td className="td-name">{item.product?.name ?? 'Producto'}</td>
                  <td className="td-qty">{item.quantity}</td>
                  <td className="td-price">{formatCOP(item.unitPrice)}</td>
                  <td className="td-sub">{formatCOP(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="divider" />

          <div className="right total-row">
            TOTAL: {formatCOP(sale.total)}
          </div>

          <div className="divider" />

          <div className="center footer">
            <div>¡Gracias por su compra!</div>
            <div style={{ marginTop: '4px' }}>Conserve su factura</div>
          </div>

          <div className="center barcode-area">
            #{String(sale.invoiceNumber).padStart(8, '0')}
          </div>
        </div>
      </div>

      {/* Visible print button */}
      <button
        onClick={handlePrint}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 20px',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          background: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          fontSize: '14px',
          fontWeight: 500,
          cursor: 'pointer',
          transition: 'background 0.15s',
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.background = 'var(--bg-surface)')
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.background = 'var(--bg-elevated)')
        }
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
        Imprimir ticket
      </button>
    </>
  );
}
