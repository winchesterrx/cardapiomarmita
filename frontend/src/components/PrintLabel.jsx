import { useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Printer } from 'lucide-react';

function formatBRL(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

export default function PrintLabel({ order, onClose }) {
  const printRef = useRef(null);

  const doPrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const w = window.open('', '_blank', 'width=400,height=600');
    w.document.write(`
      <html>
        <head>
          <title>Etiqueta — ${order.customer_name}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Courier New', monospace; padding: 12px; font-size: 13px; color: #000; background: #fff; }
            h1 { font-size: 16px; font-weight: 900; border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 8px; }
            .label { font-size: 11px; color: #555; text-transform: uppercase; letter-spacing: 0.05em; }
            .value { font-size: 13px; font-weight: 700; margin-bottom: 8px; }
            .divider { border: none; border-top: 1px dashed #999; margin: 10px 0; }
            .item { display: flex; justify-content: space-between; align-items: center; margin: 4px 0; font-size: 13px; }
            .size-badge { background: #000; color: #fff; padding: 1px 6px; border-radius: 3px; font-size: 11px; font-weight: 900; margin-right: 6px; }
            .total { display: flex; justify-content: space-between; border-top: 2px solid #000; padding-top: 8px; margin-top: 10px; font-weight: 900; font-size: 14px; }
            .footer { text-align: center; margin-top: 12px; font-size: 10px; color: #999; }
          </style>
        </head>
        <body>
          ${content}
          <script>window.onload=()=>{ window.print(); setTimeout(()=>window.close(),1000); }<\/script>
        </body>
      </html>
    `);
    w.document.close();
  };

  const items = order.items || [];
  const now   = new Date(order.order_date).toLocaleString('pt-BR');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="glass"
        style={{ borderRadius: 'var(--radius-xl)', padding: '1.5rem', width: '100%', maxWidth: 420 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.2rem', color: 'var(--amber-400)' }}>
            🏷 Prévia da Etiqueta
          </h2>
          <button className="btn-ghost" onClick={onClose} style={{ padding: '0.3rem 0.6rem' }}>
            <X size={18} />
          </button>
        </div>

        {/* Preview box */}
        <div style={{
          background: '#fff', color: '#000',
          borderRadius: 'var(--radius-md)', padding: '1rem',
          fontFamily: 'Courier New, monospace', fontSize: '13px',
          marginBottom: '1.25rem',
        }}>
          <div ref={printRef}>
            <h1>🍱 MARMITARIA</h1>
            <div className="label">Cliente</div>
            <div className="value">{order.customer_name}</div>
            
            {order.delivery_type === 'retirada' ? (
              <div className="value" style={{ marginTop: 4, color: '#2563eb' }}>RETIRAR NO LOCAL</div>
            ) : (
              <>
                <div className="label">Endereço de Entrega</div>
                <div className="value" style={{ marginBottom: 2 }}>
                  {order.address_street ? (
                    <>
                      {order.address_street}, {order.address_number}
                      {order.address_neighborhood && ` - ${order.address_neighborhood}`}
                      {order.address_reference && <><br/>Ref: {order.address_reference}</>}
                    </>
                  ) : order.customer_address}
                </div>
              </>
            )}
            <hr className="divider" />
            <div className="label" style={{ marginBottom: 6 }}>Itens do Pedido</div>
            {items.map((item, i) => {
              let parsedExtras = [];
              if (typeof item.extras === 'string') {
                try { parsedExtras = JSON.parse(item.extras); } catch (e) {}
              } else if (Array.isArray(item.extras)) {
                parsedExtras = item.extras;
              }
              return (
                <div key={i} style={{ marginBottom: 4 }}>
                  <div className="item" style={{ margin: 0 }}>
                    <span>
                      <span className="size-badge">{item.size}</span>
                      {item.quantity}× {item.product_name || item.productName}
                    </span>
                    <span>{formatBRL(item.unit_price * item.quantity)}</span>
                  </div>
                  {parsedExtras && parsedExtras.length > 0 && (
                    <div style={{ fontSize: 11, color: '#555', paddingLeft: 24, marginTop: 2 }}>
                      + {parsedExtras.map(e => e.product_name).join(', ')}
                    </div>
                  )}
                  {item.obs && (
                    <div style={{ fontSize: 11, color: '#555', fontStyle: 'italic', paddingLeft: 24, marginTop: 2 }}>
                      Obs: {item.obs}
                    </div>
                  )}
                </div>
              );
            })}
            <hr className="divider" />
            {Number(order.delivery_fee) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                <span>Taxa de Entrega</span>
                <span>{formatBRL(order.delivery_fee)}</span>
              </div>
            )}
            <div className="total">
              <span>TOTAL</span>
              <span>{formatBRL(order.total_amount)}</span>
            </div>
            <hr className="divider" />
            <div style={{ fontSize: 11, color: '#555' }}>
              💳 {order.payment_method}
              {order.change_for && ` · Troco para ${formatBRL(order.change_for)}`}
            </div>
            {order.change_for && (
              <div style={{ fontSize: 13, fontWeight: 900, marginTop: 4 }}>
                👉 DEVOLVER: {formatBRL(order.change_for - order.total_amount)}
              </div>
            )}
            {order.obs && <div style={{ fontSize: 11, color: '#555', marginTop: 4 }}>📝 {order.obs}</div>}
            <div className="footer">{now}</div>
          </div>
        </div>

        <button className="btn-primary" onClick={doPrint} style={{ width: '100%' }}>
          <Printer size={18} /> Imprimir Etiqueta
        </button>
      </motion.div>
    </motion.div>
  );
}
