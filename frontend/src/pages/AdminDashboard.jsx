import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Printer, ChefHat, LogOut, BarChart3, Calendar, Search, Clock, Package, CheckCircle, XCircle, Loader2, UtensilsCrossed, Box, DollarSign, Hourglass, Utensils, MapPin, MessageSquare, MessageCircle, CreditCard, Settings, X, Save, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import PrintLabel from '../components/PrintLabel';

function formatBRL(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

const STATUSES = [
  { key: 'pendente',   label: 'Pendente',    color: '#d97706', bg: 'rgba(245,158,11,0.1)',   icon: Clock },
  { key: 'preparando', label: 'Em Preparo',  color: '#2563eb', bg: 'rgba(59,130,246,0.1)',   icon: ChefHat },
  { key: 'pronto_para_retirar', label: 'Retirada', color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', icon: Package },
  { key: 'saiu_para_entrega', label: 'Em Rota', color: '#ec4899', bg: 'rgba(236,72,153,0.1)', icon: MapPin },
  { key: 'entregue',   label: 'Entregue',    color: '#16a34a', bg: 'rgba(34,197,94,0.1)',    icon: CheckCircle },
];

const getNextStatus = (order) => {
  if (order.status === 'pendente') return 'preparando';
  if (order.status === 'preparando') {
    return order.delivery_type === 'retirada' ? 'pronto_para_retirar' : 'saiu_para_entrega';
  }
  if (order.status === 'pronto_para_retirar' || order.status === 'saiu_para_entrega') {
    return 'entregue';
  }
  return null;
};

function OrderCard({ order, onStatusChange, onPrint }) {
  const [updating, setUpdating] = useState(false);
  const next = getNextStatus(order);

  const handleNext = async () => {
    setUpdating(true);
    try {
      await onStatusChange(order.id, next);
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Cancelar este pedido?')) return;
    setUpdating(true);
    try {
      await onStatusChange(order.id, 'cancelado');
    } finally {
      setUpdating(false);
    }
  };

  const handleWhatsApp = () => {
    if (!order.customer_phone) {
      toast.error('Telefone não informado pelo cliente.');
      return;
    }
    
    let msg = `Olá ${order.customer_name}, seu pedido `;
    if (order.status === 'saiu_para_entrega') msg += `acabou de sair para entrega! 🛵`;
    else if (order.status === 'pronto_para_retirar') msg += `está pronto para retirada! 📦`;
    else msg += `está no status: ${order.status}`;
    
    let phone = order.customer_phone.replace(/\D/g, '');
    if (!phone.startsWith('55')) phone = `55${phone}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const isCancelled = order.status === 'cancelado';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="card"
      style={{
        padding: '1.25rem',
        marginBottom: '1rem',
        opacity: isCancelled ? 0.6 : 1,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <div>
          <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            {order.customer_name}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
            <Clock size={14} />
            {formatTime(order.order_date)}
            <span>·</span>
            <span className={`badge badge-${order.status}`}>{order.status}</span>
          </div>
        </div>
        <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>
          {formatBRL(order.total_amount)}
        </span>
      </div>

      <div className="divider" style={{ margin: '0.75rem 0' }} />

      {/* Items */}
      <div style={{ marginBottom: '1rem' }}>
        {(order.items || []).map((item, i) => {
          let parsedExtras = [];
          if (typeof item.extras === 'string') {
            try { parsedExtras = JSON.parse(item.extras); } catch (e) {}
          } else if (Array.isArray(item.extras)) {
            parsedExtras = item.extras;
          }
          return (
            <div key={i} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '0.25rem' }}>
              <span className={`badge size-${item.size?.toLowerCase()}`} style={{ marginRight: 8, fontSize: '0.7rem' }}>{item.size}</span>
              <span style={{ fontWeight: 600 }}>{item.quantity}×</span> {item.product_name || item.productName}
              {parsedExtras && parsedExtras.length > 0 && (
                <div style={{ fontSize: '0.8rem', color: '#d97706', fontWeight: 600, paddingLeft: '2.5rem', marginTop: '-0.1rem' }}>
                  + {parsedExtras.map(e => e.product_name).join(', ')}
                </div>
              )}
              {item.obs && (
                <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontStyle: 'italic', paddingLeft: '2.5rem', marginTop: '-0.1rem' }}>
                  Obs: {item.obs}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Address & obs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', background: 'var(--surface-2)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
          <MapPin size={16} color={order.delivery_type === 'retirada' ? '#2563eb' : 'var(--primary)'} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            {order.delivery_type === 'retirada' ? (
              <strong style={{ color: '#2563eb' }}>Retirar no local</strong>
            ) : (
              <>
                {order.address_street}, {order.address_number}
                {order.address_neighborhood && ` - ${order.address_neighborhood}`}
                {order.address_reference && <><br/><em>Ref: {order.address_reference}</em></>}
                {order.customer_address && !order.address_street && order.customer_address}
                {Number(order.delivery_fee) > 0 && <span style={{display: 'block', color: 'var(--primary)', fontWeight: 600}}>Taxa de Entrega: {formatBRL(order.delivery_fee)}</span>}
              </>
            )}
          </span>
        </div>
        
        {order.obs && (
          <div style={{ fontSize: '0.85rem', color: 'var(--accent-hov)', fontStyle: 'italic', display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
            <MessageSquare size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{order.obs}</span>
          </div>
        )}
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CreditCard size={16} />
            <span>
              {order.payment_method}
              {order.change_for && ` · Troco p/ ${formatBRL(order.change_for)}`}
            </span>
          </div>
          {order.customer_phone && (
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
              📞 {order.customer_phone}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      {!isCancelled && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {next && (
            <button
              className="btn-primary"
              onClick={handleNext}
              disabled={updating}
              style={{ flex: 1, padding: '0.6rem', fontSize: '0.85rem', minWidth: 140 }}
            >
              {updating ? <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> : (next === 'preparando' ? <ChefHat size={16} /> : next === 'saiu_para_entrega' ? <MapPin size={16} /> : next === 'pronto_para_retirar' ? <Package size={16} /> : <CheckCircle size={16} />)}
              {next === 'preparando' ? ' Iniciar Preparo' : next === 'saiu_para_entrega' ? ' Saiu p/ Entrega' : next === 'pronto_para_retirar' ? ' Pronto p/ Retirar' : ' Marcar Entregue'}
            </button>
          )}
          <button className="btn-secondary" onClick={() => onPrint(order)} style={{ padding: '0.6rem', fontSize: '0.85rem' }}>
            <Printer size={16} /> Etiqueta
          </button>
          {order.customer_phone && (
            <button className="btn-secondary" onClick={handleWhatsApp} style={{ padding: '0.6rem', fontSize: '0.85rem', color: '#16a34a', borderColor: '#16a34a' }}>
              <MessageCircle size={16} /> Avisar Cliente
            </button>
          )}
          {order.status !== 'entregue' && (
            <button className="btn-danger" onClick={handleCancel} disabled={updating} style={{ padding: '0.6rem', fontSize: '0.85rem' }}>
              <XCircle size={16} />
            </button>
          )}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [date, setDate]         = useState(new Date().toISOString().slice(0, 10));
  const [printOrder, setPrintOrder] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [deliveryFee, setDeliveryFee]   = useState('');
  const [storeOpen, setStoreOpen]       = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const loadSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      if (data.delivery_fee) setDeliveryFee(data.delivery_fee);
      if (data.store_open !== undefined) setStoreOpen(data.store_open === 'true');
    } catch (err) {
      console.error(err);
    }
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      await api.post('/settings', { delivery_fee: deliveryFee || 0, store_open: storeOpen.toString() });
      toast.success('Configurações salvas!');
      setShowSettings(false);
    } catch {
      toast.error('Erro ao salvar configurações.');
    } finally {
      setSavingSettings(false);
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders?date=${date}`);
      setOrders(data);
    } catch {
      toast.error('Erro ao carregar pedidos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); loadSettings(); }, [date]);

  // Auto-refresh every 60s
  useEffect(() => {
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, [date]);

  const updateStatus = async (orderId, status) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...data, items: o.items } : o));
      toast.success(`Status → ${status}`);
    } catch {
      toast.error('Erro ao atualizar status.');
    }
  };

  const byStatus = (status) => orders.filter(o => o.status === status);
  const cancelled = orders.filter(o => o.status === 'cancelado');

  const totalRevenue = orders
    .filter(o => o.status !== 'cancelado')
    .reduce((s, o) => s + Number(o.total_amount), 0);

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Navbar */}
      <nav style={{
        background: 'var(--primary)',
        padding: '1rem 1.5rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 40,
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#fff' }}>
          <UtensilsCrossed size={24} />
          <span className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            Painel Gerencial
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-ghost" onClick={() => navigate('/admin/cardapio')} style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)' }}>
            <Package size={16} /> Cardápio
          </button>
          <button className="btn-ghost" onClick={() => navigate('/admin/cupons')} style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)' }}>
            <Tag size={16} /> Cupons
          </button>
          <button className="btn-ghost" onClick={() => setShowSettings(true)} style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)' }}>
            <Settings size={16} /> Frete
          </button>
          <button className="btn-ghost" onClick={() => navigate('/admin/relatorio')} style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)' }}>
            <BarChart3 size={16} /> Relatório
          </button>
          <button className="btn-ghost" onClick={() => { logout(); navigate('/admin/login'); }} style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)' }}>
            <LogOut size={16} />
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '1.5rem 1rem' }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
            <Calendar size={18} color="var(--primary)" />
            <input
              type="date"
              className="input-field"
              value={date}
              onChange={e => setDate(e.target.value)}
              style={{ width: 'auto', maxWidth: 180 }}
            />
          </div>
          <button className="btn-secondary" onClick={load}>
            <RefreshCw size={16} /> Atualizar
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { label: 'Pedidos', value: orders.filter(o => o.status !== 'cancelado').length, icon: Box, color: 'var(--accent)' },
            { label: 'Faturamento', value: formatBRL(totalRevenue), icon: DollarSign, color: '#10b981' },
            { label: 'Pendentes', value: byStatus('pendente').length, icon: Hourglass, color: '#f59e0b' },
            { label: 'Em Preparo', value: byStatus('preparando').length, icon: Utensils, color: '#3b82f6' },
          ].map(stat => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={32} color={stat.color} style={{ marginBottom: '0.5rem', opacity: 0.8 }} />
                <div style={{ fontWeight: 900, fontSize: '1.4rem', color: 'var(--text-primary)' }}>{stat.value}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{stat.label}</div>
              </div>
            );
          })}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <Loader2 size={40} color="var(--primary)" style={{ animation: 'spin 0.8s linear infinite' }} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            {STATUSES.map(s => {
              const cols = byStatus(s.key);
              const StatusIcon = s.icon;
              return (
                <div key={s.key} className="kanban-col" style={{ background: 'var(--surface)', borderTop: `4px solid ${s.color}`, boxShadow: 'var(--shadow-md)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                    <StatusIcon size={20} color={s.color} />
                    <span style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.05rem' }}>{s.label}</span>
                    <span style={{ marginLeft: 'auto', background: s.bg, color: s.color, borderRadius: 999, padding: '0.1rem 0.6rem', fontSize: '0.8rem', fontWeight: 800 }}>
                      {cols.length}
                    </span>
                  </div>

                  {cols.length === 0 ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0', fontSize: '0.9rem', background: 'var(--bg-body)', borderRadius: 'var(--radius-md)', border: '2px dashed var(--border-light)' }}>
                      Nenhum pedido
                    </div>
                  ) : (
                    <AnimatePresence>
                      {cols.map(order => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          onStatusChange={updateStatus}
                          onPrint={setPrintOrder}
                        />
                      ))}
                    </AnimatePresence>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Cancelados */}
        {cancelled.length > 0 && (
          <details style={{ marginTop: '2rem' }}>
            <summary style={{ color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600, padding: '1rem', background: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
              <XCircle size={16} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '0.5rem' }} />
              Pedidos Cancelados ({cancelled.length})
            </summary>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
              {cancelled.map(o => (
                <OrderCard key={o.id} order={o} onStatusChange={updateStatus} onPrint={setPrintOrder} />
              ))}
            </div>
          </details>
        )}
      </div>

      <AnimatePresence>
        {printOrder && <PrintLabel order={printOrder} onClose={() => setPrintOrder(null)} />}
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="card" style={{ width: '100%', maxWidth: 400, borderRadius: 'var(--radius-xl)', padding: '1.5rem', background: 'var(--surface)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 className="font-display" style={{ fontSize: '1.25rem', color: 'var(--primary)' }}>Configurações</h3>
                <button className="btn-ghost" onClick={() => setShowSettings(false)} style={{ padding: '0.4rem' }}><X size={18} /></button>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  Taxa de Entrega Padrão (R$)
                </label>
                <input
                  type="number" step="0.01" className="input-field"
                  value={deliveryFee} onChange={e => setDeliveryFee(e.target.value)}
                  placeholder="Ex: 5.00"
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={storeOpen}
                    onChange={e => setStoreOpen(e.target.checked)}
                    style={{ width: 18, height: 18 }}
                  />
                  Loja Aberta (Aceitando Pedidos)
                </label>
              </div>
              <button className="btn-primary" onClick={saveSettings} disabled={savingSettings} style={{ width: '100%', padding: '0.8rem' }}>
                {savingSettings ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <><Save size={18} /> Salvar Configurações</>}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
