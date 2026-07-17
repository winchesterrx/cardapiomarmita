import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BarChart3, Calendar, Loader2, RefreshCw, Printer, UtensilsCrossed, Utensils, CupSoda, CheckCircle, Package } from 'lucide-react';
import api from '../lib/api';

function formatBRL(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

export default function KitchenReport() {
  const navigate = useNavigate();
  const [date, setDate]     = useState(new Date().toISOString().slice(0, 10));
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/menus/report?date=${date}`);
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [date]);

  const marmitaRows = data?.rows?.filter(r => r.size !== 'UN') || [];
  const bebidaRows  = data?.rows?.filter(r => r.size === 'UN') || [];
  const extrasRows  = data?.extras || [];
  const totals = data?.totals || { P: 0, M: 0, G: 0 };
  const totalMarmitas = (totals.P || 0) + (totals.M || 0) + (totals.G || 0);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-body)' }}>
      {/* Navbar */}
      <nav style={{ background: 'var(--primary)', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', position: 'sticky', top: 0, zIndex: 40, boxShadow: 'var(--shadow-md)' }}>
        <button className="btn-ghost" onClick={() => navigate('/admin')} style={{ padding: '0.5rem', color: '#fff' }}>
          <ArrowLeft size={20} />
        </button>
        <span className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
          Relatório de Produção
        </span>
      </nav>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '1.5rem 1rem' }}>
        {/* Toolbar */}
        <div className="no-print" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
            <Calendar size={18} color="var(--primary)" />
            <input
              type="date" className="input-field" value={date}
              onChange={e => setDate(e.target.value)}
              style={{ width: 'auto', maxWidth: 180 }}
            />
          </div>
          <button className="btn-secondary" onClick={load} style={{ padding: '0.75rem 1rem' }}>
            <RefreshCw size={16} /> Atualizar
          </button>
          <button className="btn-primary" onClick={() => window.print()} style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Printer size={16} /> Imprimir
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <Loader2 size={40} color="var(--primary)" style={{ animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
          </div>
        ) : !data || (marmitaRows.length === 0 && bebidaRows.length === 0) ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <BarChart3 size={48} style={{ opacity: 0.3, marginBottom: '1rem', margin: '0 auto' }} />
            <p style={{ fontSize: '1.1rem' }}>Nenhum pedido encontrado para esta data.</p>
          </div>
        ) : (
          <>
            {/* Totais de Marmitas — resumo destaque */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
              {[
                { label: 'Pequenas (P)', value: totals.P || 0, color: 'var(--primary)', icon: Utensils },
                { label: 'Médias (M)',   value: totals.M || 0, color: 'var(--primary)', icon: UtensilsCrossed },
                { label: 'Grandes (G)',  value: totals.G || 0, color: 'var(--primary)', icon: UtensilsCrossed },
                { label: 'Total Geral',  value: totalMarmitas,  color: '#16a34a',        icon: CheckCircle },
              ].map(stat => {
                const Icon = stat.icon;
                return (
                  <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
                    <Icon size={28} color={stat.color} style={{ margin: '0 auto 0.5rem auto', opacity: 0.8 }} />
                    <div style={{ fontWeight: 900, fontSize: '2.2rem', color: stat.color, lineHeight: 1 }}>{stat.value}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 8, fontWeight: 700, textTransform: 'uppercase' }}>{stat.label}</div>
                  </motion.div>
                );
              })}
            </div>

            {/* Detalhamento por produto — Marmitas */}
            {marmitaRows.length > 0 && (
              <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderTop: '3px solid var(--primary)' }}>
                <h3 style={{ color: 'var(--primary)', fontFamily: 'Playfair Display', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UtensilsCrossed size={20} /> Marmitas — Detalhamento
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Produto', 'Tamanho', 'Qtd'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid var(--border-light)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {marmitaRows.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '0.75rem', color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 600 }}>{row.product_name}</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span className={`badge size-${row.size.toLowerCase()}`}>{row.size}</span>
                        </td>
                        <td style={{ padding: '0.75rem', fontWeight: 900, color: 'var(--primary)', fontSize: '1.1rem' }}>{row.total_qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Detalhamento — Bebidas */}
            {bebidaRows.length > 0 && (
              <div className="card" style={{ padding: '1.5rem', borderTop: '3px solid #3b82f6' }}>
                <h3 style={{ color: '#3b82f6', fontFamily: 'Playfair Display', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CupSoda size={20} /> Bebidas
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Bebida', 'Qtd Vendida'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid var(--border-light)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bebidaRows.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '0.75rem', color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 600 }}>{row.product_name}</td>
                        <td style={{ padding: '0.75rem', fontWeight: 900, color: '#3b82f6', fontSize: '1.1rem' }}>{row.total_qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Detalhamento — Adicionais (Extras) */}
            {extrasRows.length > 0 && (
              <div className="card" style={{ padding: '1.5rem', borderTop: '3px solid #d97706', marginTop: '1.5rem' }}>
                <h3 style={{ color: '#d97706', fontFamily: 'Playfair Display', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Package size={20} /> Adicionais (Extras)
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Adicional', 'Qtd Preparar'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid var(--border-light)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {extrasRows.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '0.75rem', color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 600 }}>{row.product_name}</td>
                        <td style={{ padding: '0.75rem', fontWeight: 900, color: '#d97706', fontSize: '1.1rem' }}>{row.total_qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
