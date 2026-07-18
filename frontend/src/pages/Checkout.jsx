import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Trash2, MapPin, MessageCircle, Info, Plus, Minus, CheckCircle2, Package, Truck, Store, ShoppingCart, Tag, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import api from '../lib/api';

const WHATSAPP_NUMBER = '5511999999999';

function formatBRL(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, total, totalItems, addItem, removeItem, removeEntireItem, clearCart } = useCart();
  const { userName, userPhone, loginUser } = useUser();

  const [form, setForm] = useState({ 
    name: userName || '', phone: userPhone || '', deliveryType: 'delivery', 
    addressStreet: '', addressNumber: '', addressNeighborhood: '', addressReference: '', 
    payment: 'Pix', changeFor: '', obs: '' 
  });
  const [saving, setSaving] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [storeOpen, setStoreOpen] = useState(true);
  
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    api.get('/settings').then(res => {
      if (res.data.delivery_fee) {
        setDeliveryFee(Number(res.data.delivery_fee));
      }
      if (res.data.store_open !== undefined) {
        setStoreOpen(res.data.store_open === 'true');
      }
    }).catch(console.error);
  }, []);

  const validateCoupon = async (e) => {
    e?.preventDefault();
    if (!couponCode) return;
    setValidatingCoupon(true);
    setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode.toUpperCase() });
      setCoupon(data);
      toast.success('Cupom aplicado!');
    } catch (err) {
      setCoupon(null);
      setCouponError(err.response?.data?.error || 'Cupom inválido');
    } finally {
      setValidatingCoupon(false);
    }
  };

  let finalDeliveryFee = form.deliveryType === 'delivery' ? deliveryFee : 0;
  let discountAmount = 0;
  
  if (coupon) {
    if (coupon.type === 'fixed') {
      discountAmount = parseFloat(coupon.value);
    } else if (coupon.type === 'percentage') {
      discountAmount = total * (parseFloat(coupon.value) / 100);
    } else if (coupon.type === 'free_shipping') {
      discountAmount = finalDeliveryFee;
      finalDeliveryFee = 0;
    }
  }

  let finalTotal = total + finalDeliveryFee - discountAmount;
  if (finalTotal < 0) finalTotal = 0;

  if (!storeOpen) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'var(--bg-body)' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <Store size={40} color="var(--text-muted)" />
        </div>
        <h2 className="font-display" style={{ color: 'var(--text-primary)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Loja Fechada</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>No momento não estamos aceitando novos pedidos.</p>
        <button className="btn-primary" onClick={() => navigate('/')}>Voltar ao Cardápio</button>
      </div>
    );
  }

  if (totalItems === 0 && !saving) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'var(--bg-body)' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <ShoppingCart size={40} color="var(--text-muted)" />
        </div>
        <h2 className="font-display" style={{ color: 'var(--text-primary)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Sua sacola está vazia</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Que tal dar uma olhada no cardápio de hoje?</p>
        <button className="btn-primary" onClick={() => navigate('/')}>Ver Cardápio</button>
      </div>
    );
  }

  const handleFinish = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/orders', {
        customer_name: form.name,
        customer_phone: form.phone,
        delivery_type: form.deliveryType,
        delivery_fee: finalDeliveryFee,
        address_street: form.addressStreet,
        address_number: form.addressNumber,
        address_neighborhood: form.addressNeighborhood,
        address_reference: form.addressReference,
        payment_method: form.payment,
        coupon_code: coupon ? coupon.code : undefined,
        change_for: form.payment === 'Dinheiro' && form.changeFor ? Number(form.changeFor.replace(',', '.')) || null : null,
        obs: form.obs,
        items: items.map(i => ({
          menu_item_id: i.menuItemId,
          product_name: i.productName,
          quantity: i.quantity,
          obs: i.obs,
          extras: i.extras,
          unit_price: i.price
        })),
      });

      // Gerar link do WhatsApp
      const orderId = data.order?.id || data.order_id || '000000';
      let text = `*Novo Pedido (#${orderId.slice(0, 6)})*\n\n`;
      text += `*Cliente:* ${form.name}\n`;
      if (form.phone) text += `*Telefone:* ${form.phone}\n`;
      if (form.deliveryType === 'retirada') {
        text += `*Opção:* Retirar no local\n`;
      } else {
        text += `*Endereço:* ${form.addressStreet}, ${form.addressNumber}\n`;
        if (form.addressNeighborhood) text += `*Bairro:* ${form.addressNeighborhood}\n`;
        if (form.addressReference) text += `*Referência:* ${form.addressReference}\n`;
      }
      text += `\n*Pedido:*\n`;
      items.forEach(i => {
        text += `- ${i.quantity}x ${i.productName} (${i.size === 'UN' ? 'Bebida' : i.size}) — ${formatBRL(i.price * i.quantity)}\n`;
        if (i.extras && i.extras.length > 0) {
          text += `  _Adicionais: ${i.extras.map(e => e.product_name).join(', ')}_\n`;
        }
        if (i.obs) {
          text += `  _Obs: ${i.obs}_\n`;
        }
      });
      text += `\n*Subtotal:* ${formatBRL(total)}\n`;
      if (form.deliveryType === 'delivery' && deliveryFee > 0 && !(coupon?.type === 'free_shipping')) {
        text += `*Taxa de Entrega:* ${formatBRL(deliveryFee)}\n`;
      }
      if (coupon) {
        text += `*Desconto (${coupon.code}):* -${formatBRL(discountAmount)}\n`;
      }
      text += `*Total a pagar:* ${formatBRL(finalTotal)}\n`;
      
      text += `\n*Pagamento:* ${form.payment}\n`;
      if (form.payment === 'Dinheiro' && form.changeFor) {
        const changeVal = Number(form.changeFor.replace(',', '.'));
        text += `*Troco para:* ${formatBRL(changeVal)} (Devolver ${formatBRL(changeVal - finalTotal)})\n`;
      }
      if (form.obs) {
        text += `\n*Observação Geral:* ${form.obs}\n`;
      }

      // Update user context
      loginUser(form.phone.replace(/\D/g, ''), form.name);

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      clearCart();
      window.location.href = url;
    } catch (err) {
      console.error('Erro no Checkout:', err);
      alert(err.response?.data?.error || 'Erro ao enviar pedido. Verifique o console para mais detalhes.');
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-body)' }}>
      {/* Navbar */}
      <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-light)', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', position: 'sticky', top: 0, zIndex: 40 }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--text-secondary)' }}>
          <ArrowLeft size={24} />
        </button>
        <span className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          Sacola
        </span>
      </nav>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '1.5rem 1rem 6rem' }}>
        <form onSubmit={handleFinish} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Seção 1: Itens do Pedido */}
          <section>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>Itens do Pedido</h3>
            <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-xl)', padding: '1.25rem', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
              <AnimatePresence>
                {items.map((item, idx) => (
                  <motion.div 
                    layout 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                    exit={{ opacity: 0, height: 0, overflow: 'hidden' }} 
                    key={item.cartItemId} 
                    style={{ borderBottom: idx < items.length - 1 ? '1px solid var(--border-light)' : 'none', paddingBottom: idx < items.length - 1 ? '1rem' : 0, marginBottom: idx < items.length - 1 ? '1rem' : 0 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <div style={{ flex: 1, paddingRight: '1rem' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2, marginBottom: '0.2rem' }}>
                          {item.productName}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {item.size === 'UN' ? 'Bebida' : `Tamanho ${item.size}`} · {formatBRL(item.price)}/un
                        </div>
                        {item.extras && item.extras.length > 0 && (
                          <div style={{ fontSize: '0.8rem', color: '#d97706', marginTop: '0.2rem', fontWeight: 600 }}>
                            + {item.extras.map(e => e.product_name).join(', ')}
                          </div>
                        )}
                        {item.obs && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '0.2rem', fontStyle: 'italic' }}>
                            Obs: {item.obs}
                          </div>
                        )}
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                        {formatBRL(item.price * item.quantity)}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <button type="button" onClick={() => removeEntireItem(item.cartItemId)} style={{ background: 'none', border: 'none', padding: '0.4rem', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 500 }}>
                        <Trash2 size={16} /> Remover
                      </button>
                      <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface-3)', borderRadius: 'var(--radius-lg)', padding: '0.15rem' }}>
                        <button type="button" onClick={() => removeItem(item.cartItemId)} style={{ width: 32, height: 32, border: 'none', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Minus size={16} />
                        </button>
                        <span style={{ width: 24, textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>{item.quantity}</span>
                        <button type="button" onClick={() => addItem(item)} disabled={item.quantity >= item.stockAvailable} style={{ width: 32, height: 32, border: 'none', background: 'transparent', color: item.quantity >= item.stockAvailable ? 'var(--text-muted)' : 'var(--text-primary)', cursor: item.quantity >= item.stockAvailable ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>

          {/* Seção 2: Entrega e Dados */}
          <section>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Package size={18} color="var(--primary)" /> Opções de Retirada/Entrega
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <button type="button" onClick={() => setForm(f => ({ ...f, deliveryType: 'retirada' }))}
                style={{ padding: '1rem 0.5rem', borderRadius: 'var(--radius-md)', border: `2px solid ${form.deliveryType === 'retirada' ? 'var(--primary)' : 'var(--border-strong)'}`, background: form.deliveryType === 'retirada' ? 'var(--primary-sub)' : 'var(--surface)', color: form.deliveryType === 'retirada' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <Store size={24} /> Retirar no Local
              </button>
              <button type="button" onClick={() => setForm(f => ({ ...f, deliveryType: 'delivery' }))}
                style={{ padding: '1rem 0.5rem', borderRadius: 'var(--radius-md)', border: `2px solid ${form.deliveryType === 'delivery' ? 'var(--primary)' : 'var(--border-strong)'}`, background: form.deliveryType === 'delivery' ? 'var(--primary-sub)' : 'var(--surface)', color: form.deliveryType === 'delivery' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <Truck size={24} /> Entregar pra Mim
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input className="input-field" placeholder="Seu nome completo" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              <input 
                type="tel"
                className="input-field" 
                placeholder="(DDD) 90000-0000" 
                required 
                value={form.phone} 
                onChange={e => {
                  let v = e.target.value.replace(/\D/g, '');
                  if (v.length > 11) v = v.slice(0, 11);
                  if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
                  if (v.length > 9) v = `${v.slice(0,9)}-${v.slice(9)}`;
                  setForm(f => ({ ...f, phone: v }));
                }} 
              />
              
              <AnimatePresence>
                {form.deliveryType === 'delivery' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflow: 'hidden' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
                      <input className="input-field" placeholder="Rua / Avenida" required value={form.addressStreet} onChange={e => setForm(f => ({ ...f, addressStreet: e.target.value }))} />
                      <input className="input-field" placeholder="Número" required value={form.addressNumber} onChange={e => setForm(f => ({ ...f, addressNumber: e.target.value }))} />
                    </div>
                    <input className="input-field" placeholder="Bairro" required value={form.addressNeighborhood} onChange={e => setForm(f => ({ ...f, addressNeighborhood: e.target.value }))} />
                    <input className="input-field" placeholder="Ponto de Referência (Opcional)" value={form.addressReference} onChange={e => setForm(f => ({ ...f, addressReference: e.target.value }))} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Seção de Cupom */}
          <section>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Tag size={18} color="var(--primary)" /> Cupom de Desconto
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input className="input-field" placeholder="Insira o código do cupom" value={couponCode} onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); setCoupon(null); }} style={{ flex: 1 }} disabled={validatingCoupon} />
              <button type="button" className="btn-primary" onClick={validateCoupon} disabled={validatingCoupon || !couponCode}>
                {validatingCoupon ? <Loader2 size={16} className="spin" /> : 'Aplicar'}
              </button>
            </div>
            {couponError && <p style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '0.5rem', fontWeight: 600 }}>{couponError}</p>}
            {coupon && (
              <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'var(--primary-sub)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} />
                  Cupom {coupon.code} aplicado! (-{formatBRL(discountAmount)})
                </div>
                <button type="button" onClick={() => { setCoupon(null); setCouponCode(''); }} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </section>

          {/* Seção 3: Pagamento */}
          <section>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>Forma de Pagamento</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
              {['Pix', 'Dinheiro', 'Cartão'].map(pt => (
                <button type="button" key={pt} onClick={() => setForm(f => ({ ...f, payment: pt }))}
                  style={{ padding: '0.75rem 0.5rem', borderRadius: 'var(--radius-md)', border: `2px solid ${form.payment === pt ? 'var(--primary)' : 'var(--border-strong)'}`, background: form.payment === pt ? 'var(--primary-sub)' : 'var(--surface)', color: form.payment === pt ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                  {form.payment === pt && <CheckCircle2 size={16} />}
                  {pt}
                </button>
              ))}
            </div>
            
            <AnimatePresence>
              {form.payment === 'Dinheiro' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                    O total do seu pedido é <strong>{formatBRL(finalTotal)}</strong>. Vai precisar de troco para quanto?
                  </div>
                  <input type="text" inputMode="decimal" className="input-field" placeholder="Ex: 50,00 (Deixe em branco se não precisar)" value={form.changeFor} onChange={e => {
                    const val = e.target.value.replace(/[^0-9.,]/g, '');
                    setForm(f => ({ ...f, changeFor: val }));
                  }} />
                  {form.changeFor && Number(form.changeFor.replace(',', '.')) > finalTotal && (
                    <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'var(--primary-sub)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 size={18} />
                      Tudo certo! Seu troco será de {formatBRL(Number(form.changeFor.replace(',', '.')) - finalTotal)}
                    </div>
                  )}
                  {form.changeFor && Number(form.changeFor.replace(',', '.')) > 0 && Number(form.changeFor.replace(',', '.')) < finalTotal && (
                    <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#ef4444', fontWeight: 600 }}>
                      O valor inserido é menor que o total!
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Seção 4: Observação Geral */}
          <section>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Info size={18} color="var(--primary)" /> Observação Geral
            </h3>
            <textarea className="input-field" placeholder="Ex: Deixar na portaria, mandar talheres..." rows={2} style={{ resize: 'vertical' }} value={form.obs} onChange={e => setForm(f => ({ ...f, obs: e.target.value }))} />
          </section>

          {/* Floating Action Button */}
          <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '1rem', background: 'var(--surface)', borderTop: '1px solid var(--border-light)', zIndex: 50, boxShadow: '0 -4px 12px rgba(0,0,0,0.05)' }}>
            <div style={{ maxWidth: 640, margin: '0 auto' }}>
              {finalDeliveryFee > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                  <span>Subtotal: {formatBRL(total)}</span>
                  <span>Taxa de Entrega: {formatBRL(finalDeliveryFee)}</span>
                </div>
              )}
              {coupon && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--primary)', marginBottom: '0.2rem', fontWeight: 600 }}>
                  <span>Desconto ({coupon.code})</span>
                  <span>-{formatBRL(discountAmount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total a pagar</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>{formatBRL(finalTotal)}</div>
                </div>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={saving || !form.name.trim() || !form.phone.trim() || (form.deliveryType === 'delivery' && (!form.addressStreet.trim() || !form.addressNumber.trim()))} 
                  style={{ padding: '1rem 1.5rem', background: '#25D366' }}
                >
                  <MessageCircle size={20} />
                  Enviar Pedido
                </button>
              </div>
            </div>
          </div>
          
        </form>
      </div>
    </div>
  );
}
