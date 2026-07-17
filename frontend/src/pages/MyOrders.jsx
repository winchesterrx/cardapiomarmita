import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Package, CheckCircle, ChefHat, Phone, Box, Calendar } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';
import BottomNav from '../components/BottomNav';

function formatBRL(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v));
}

function formatDate(d) {
  return new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

function formatPhoneDisplay(phone) {
  if (!phone) return '';
  let v = phone.replace(/\D/g, '');
  if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
  if (v.length > 9) v = `${v.slice(0,9)}-${v.slice(9)}`;
  return v;
}

export default function MyOrders() {
  const navigate = useNavigate();
  const { userPhone, userName, orders, activeOrder, loginUser, logoutUser } = useUser();
  const [phoneInput, setPhoneInput] = useState('');
  
  const handleLogin = (e) => {
    e.preventDefault();
    const phone = phoneInput.replace(/\D/g, '');
    if (phone.length < 10) return alert('Digite um telefone válido.');
    loginUser(phone, '');
  };

  const getTimelineSteps = (order) => {
    const isRetirada = order.delivery_type === 'retirada';
    
    const steps = [
      { key: 'pendente', label: 'Pendente', icon: Clock },
      { key: 'preparando', label: 'Em Preparo', icon: ChefHat },
    ];
    
    if (isRetirada) {
      steps.push({ key: 'pronto_para_retirar', label: 'Pronto p/ Retirar', icon: Package });
    } else {
      steps.push({ key: 'saiu_para_entrega', label: 'Saiu p/ Entrega', icon: MapPin });
    }
    
    steps.push({ key: 'entregue', label: 'Concluído', icon: CheckCircle });
    
    let activeIndex = steps.findIndex(s => s.key === order.status);
    if (activeIndex === -1) activeIndex = 0;
    if (order.status === 'cancelado') activeIndex = -1;
    
    return { steps, activeIndex };
  };

  const renderTimeline = (order) => {
    if (order.status === 'cancelado') {
      return <div style={{ color: '#ef4444', fontWeight: 600, padding: '1rem', background: '#fef2f2', borderRadius: '8px', textAlign: 'center' }}>Este pedido foi cancelado.</div>;
    }
    
    const { steps, activeIndex } = getTimelineSteps(order);
    
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', marginTop: '1rem' }}>
        <div style={{ position: 'absolute', top: 20, left: 30, right: 30, height: 4, background: 'var(--border-light)', zIndex: 0 }}></div>
        <div style={{ position: 'absolute', top: 20, left: 30, width: `${(activeIndex / (steps.length - 1)) * 100}%`, height: 4, background: 'var(--primary)', zIndex: 0, transition: 'width 0.5s' }}></div>
        
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx === activeIndex;
          const isPast = idx <= activeIndex;
          return (
            <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, position: 'relative' }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: isPast ? 'var(--primary)' : 'var(--surface)', border: `3px solid ${isPast ? 'var(--primary)' : 'var(--border-strong)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: isPast ? '#fff' : 'var(--text-muted)', marginBottom: '0.5rem', transition: 'all 0.3s', boxShadow: isActive ? '0 0 0 4px var(--primary-sub)' : 'none' }}>
                <Icon size={20} />
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: isActive ? 800 : 600, color: isPast ? 'var(--text-primary)' : 'var(--text-muted)', textAlign: 'center', width: 70 }}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-body)' }}>
      {/* Navbar */}
      <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-light)', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <ArrowLeft size={24} />
          </button>
          <span className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Meus Pedidos
          </span>
        </div>
        {userPhone && (
          <button onClick={logoutUser} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
            Sair
          </button>
        )}
      </nav>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '1.5rem 1rem 7rem' }}>
        {!userPhone ? (
          <div style={{ background: 'var(--surface)', padding: '2rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, background: 'var(--primary-sub)', color: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <Phone size={32} />
            </div>
            <h2 className="font-display" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Acompanhe seu pedido</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
              Informe o número de WhatsApp usado no pedido para acompanhar o status e ver o histórico.
            </p>
            <form onSubmit={handleLogin}>
              <input 
                type="tel" 
                className="input-field" 
                placeholder="(DDD) 90000-0000" 
                value={phoneInput} 
                onChange={(e) => {
                  let v = e.target.value.replace(/\D/g, '');
                  if (v.length > 11) v = v.slice(0, 11);
                  if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
                  if (v.length > 9) v = `${v.slice(0,9)}-${v.slice(9)}`;
                  setPhoneInput(v);
                }}
                style={{ marginBottom: '1rem', textAlign: 'center', fontSize: '1.1rem', letterSpacing: '1px' }}
              />
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>Acessar Pedidos</button>
            </form>
          </div>
        ) : (
          <div>
            {/* Header info */}
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                Olá{userName ? `, ${userName}` : ''}! 👋
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Telefone cadastrado: <strong>{formatPhoneDisplay(userPhone)}</strong>
              </p>
            </div>

            {/* Pedido Ativo */}
            {activeOrder && (
              <div style={{ marginBottom: '2.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 0 4px var(--primary-sub)' }}></div>
                  Pedido em andamento
                </h3>
                <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: 'var(--radius-xl)', border: '2px solid var(--primary)', boxShadow: '0 8px 24px rgba(245, 158, 11, 0.15)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>#{activeOrder.id.split('-')[0].toUpperCase()}</span>
                      <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)', marginTop: 2 }}>
                        {formatBRL(activeOrder.total_amount)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Realizado às</span>
                      <div style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {new Date(activeOrder.order_date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ marginBottom: '2rem' }}>
                    {renderTimeline(activeOrder)}
                  </div>
                  
                  <div className="divider" style={{ margin: '1.5rem 0' }}></div>
                  
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Itens do Pedido:</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {activeOrder.items?.map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                        <div>
                          <span style={{ fontWeight: 600 }}>{item.quantity}x</span> {item.product_name}
                        </div>
                        <span style={{ color: 'var(--text-secondary)' }}>{formatBRL(item.unit_price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Histórico */}
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={18} /> Histórico de Pedidos
              </h3>
              
              {orders.filter(o => o.id !== activeOrder?.id).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
                  <Box size={32} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
                  <p style={{ color: 'var(--text-secondary)' }}>Você não possui outros pedidos.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {orders.filter(o => o.id !== activeOrder?.id).map((order) => (
                    <div key={order.id} style={{ background: 'var(--surface)', padding: '1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 2 }}>{formatDate(order.order_date)}</div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{formatBRL(order.total_amount)}</div>
                        </div>
                        <div>
                          <span className={`badge badge-${order.status}`}>{order.status === 'cancelado' ? 'Cancelado' : 'Concluído'}</span>
                        </div>
                      </div>
                      
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        {order.items?.map((item, i) => (
                          <div key={i}>
                            <span style={{ fontWeight: 600 }}>{item.quantity}x</span> {item.product_name}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
