import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, UtensilsCrossed, Clock, AlertCircle, CupSoda, Plus, Minus, X, Info } from 'lucide-react';
import api from '../lib/api';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import BottomNav from '../components/BottomNav';

const SIZE_LABELS = { P: 'Pequena', M: 'Média', G: 'Grande', UN: 'Unidade' };

function formatBRL(v) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

function SkeletonHero() {
  return (
    <div style={{ width: '100%', height: '40vh', position: 'relative', background: 'var(--surface-3)' }} className="shimmer" />
  );
}

function ProductModal({ selectedItem, isDrink, isOpen, onClose, adicionais = [] }) {
  const { addItem } = useCart();
  const [obs, setObs] = useState('');
  const [qty, setQty] = useState(1);
  const [selectedExtras, setSelectedExtras] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setObs('');
      setQty(1);
      setSelectedExtras([]);
    }
  }, [isOpen, selectedItem]);

  if (!isOpen || !selectedItem) return null;

  const available = selectedItem.stock_limit - selectedItem.sold_count;
  const isOutOfStock = available <= 0;

  const extrasTotal = selectedExtras.reduce((sum, extra) => sum + Number(extra.price), 0);
  const unitTotal = Number(selectedItem.price) + extrasTotal;

  const handleAdd = () => {
    if (isOutOfStock) return;
    addItem({
      menuItemId:     selectedItem.id,
      productName:    selectedItem.product_name || selectedItem.title || 'Produto',
      size:           selectedItem.size || 'UN',
      price:          unitTotal, // includes extras price
      stockAvailable: available,
      category:       isDrink ? 'bebida' : 'marmita',
      obs:            obs.trim(),
      quantity:       qty,
      extras:         selectedExtras // pass selected extras to cart
    });
    onClose();
  };

  const toggleExtra = (extra) => {
    setSelectedExtras(prev => {
      const exists = prev.find(e => e.id === extra.id);
      if (exists) return prev.filter(e => e.id !== extra.id);
      return [...prev, extra];
    });
  };

  return (
    <AnimatePresence>
      <div className="overlay" onClick={onClose}>
        <motion.div 
          className="modal-content"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={e => e.stopPropagation()}
        >
          <button 
            onClick={onClose}
            style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'var(--surface-3)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
          >
            <X size={20} />
          </button>

          {isDrink && selectedItem.image_url && (
            <img src={selectedItem.image_url} alt={selectedItem.product_name} style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 'var(--radius-lg)', marginBottom: '1rem' }} />
          )}

          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
            {selectedItem.product_name || selectedItem.title}
          </h2>
          
          <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.25rem', marginBottom: '1rem' }}>
            {!isDrink && <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, marginRight: 8 }}>Tam. {SIZE_LABELS[selectedItem.size]}</span>}
            {formatBRL(unitTotal)}
          </div>

          <div className="divider" style={{ margin: '1rem 0' }} />

          {/* Adicionais (Extras) */}
          {!isDrink && adicionais.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
                <Plus size={16} /> Turbinar marmita (Adicionais)
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {adicionais.map(extra => {
                  const isSelected = selectedExtras.some(e => e.id === extra.id);
                  return (
                    <label key={extra.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-light)'}`, background: isSelected ? 'var(--primary-sub)' : 'var(--surface)', cursor: 'pointer', transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input type="checkbox" checked={isSelected} onChange={() => toggleExtra(extra)} style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} />
                        <span style={{ fontWeight: 600, color: isSelected ? 'var(--primary-hov)' : 'var(--text-secondary)' }}>{extra.product_name}</span>
                      </div>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>+ {formatBRL(extra.price)}</span>
                    </label>
                  );
                })}
              </div>
              <div className="divider" style={{ margin: '1.5rem 0 1rem' }} />
            </div>
          )}

          {/* Observations */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              <Info size={16} /> Alguma observação?
            </label>
            <textarea 
              className="input-field" 
              placeholder={isDrink ? "Ex: Bem gelada" : "Ex: Sem cebola, feijão por baixo"}
              value={obs}
              onChange={e => setObs(e.target.value)}
              rows={2}
              style={{ resize: 'none' }}
            />
          </div>

          {/* Quantity & Add to Cart */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface-3)', borderRadius: 'var(--radius-lg)', padding: '0.25rem' }}>
              <button 
                onClick={() => setQty(q => Math.max(1, q - 1))}
                style={{ width: 40, height: 40, border: 'none', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Minus size={18} />
              </button>
              <span style={{ width: 30, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
              <button 
                onClick={() => setQty(q => Math.min(available, q + 1))}
                disabled={qty >= available}
                style={{ width: 40, height: 40, border: 'none', background: 'transparent', color: qty >= available ? 'var(--text-muted)' : 'var(--text-primary)', cursor: qty >= available ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Plus size={18} />
              </button>
            </div>
            
            <button 
              className="btn-primary" 
              onClick={handleAdd} 
              disabled={isOutOfStock}
              style={{ flex: 1, padding: '1rem' }}
            >
              {isOutOfStock ? 'Esgotado' : <>Adicionar <span style={{ fontWeight: 900, marginLeft: '0.5rem' }}>{formatBRL(unitTotal * qty)}</span></>}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function DrinkCard({ product, onClick }) {
  const startingPrice = Math.min(...product.sizes.map(s => Number(s.price)));
  return (
    <motion.div 
      className="card"
      layout 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(product.sizes[0])}
      style={{ cursor: 'pointer', display: 'flex', flexDirection: 'row', height: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border-light)' }}
    >
      <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <h3 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem', lineHeight: 1.3 }}>
          {product.product_name}
        </h3>
        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.product_description || 'Bebida gelada para acompanhar.'}
        </p>
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', fontFamily: 'Inter, system-ui, sans-serif' }}>
            {formatBRL(startingPrice)}
          </span>
        </div>
      </div>
      {product.image_url && (
        <div style={{ width: 110, height: 110, flexShrink: 0, overflow: 'hidden', padding: '0.5rem' }}>
          <img src={product.image_url} alt={product.product_name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} onError={e => { e.target.style.display = 'none'; }} />
        </div>
      )}
    </motion.div>
  );
}

export default function MenuPage() {
  const [menuData, setMenuData] = useState(null);
  const [upcomingMenus, setUpcomingMenus] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDrinkModal, setIsDrinkModal] = useState(false);
  
  const { totalItems, total } = useCart();
  const { activeOrder } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/menus/today'),
      api.get('/menus/upcoming').catch(() => ({ data: [] }))
    ])
      .then(([todayRes, upcomingRes]) => {
        setMenuData(todayRes.data);
        setUpcomingMenus(upcomingRes.data);
      })
      .catch(() => setError('Não foi possível carregar o cardápio. Tente novamente.'))
      .finally(() => setLoading(false));
  }, []);

  const { marmitaSizes, bebidas, adicionais } = useMemo(() => {
    if (!menuData?.items?.length) return { marmitaSizes: [], bebidas: [], adicionais: [] };
    
    const marmitas = menuData.items.filter(i => i.product_id === 'prod-dish');
    const bebidas = menuData.items.filter(i => i.product_id !== 'prod-dish' && i.category === 'bebida');
    const adicionais = menuData.items.filter(i => i.product_id !== 'prod-dish' && i.category === 'adicional');

    const marmitaSizes = marmitas.map(i => ({
      ...i, 
      title: menuData.menu.title
    }));

    const bebidaMap = new Map();
    menuData.items.filter(i => i.category === 'bebida').forEach(item => {
      if (!bebidaMap.has(item.product_id)) {
        bebidaMap.set(item.product_id, {
          product_id: item.product_id, product_name: item.product_name,
          product_description: item.product_description, image_url: item.image_url,
          category: item.category, sizes: [],
        });
      }
      bebidaMap.get(item.product_id).sizes.push(item);
    });

    return { marmitaSizes, bebidas: Array.from(bebidaMap.values()) };
  }, [menuData]);

  const handleOpenModal = (item, isDrink) => {
    setIsDrinkModal(isDrink);
    setSelectedItem(item);
  };

  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });

  return (
    <div style={{ minHeight: '100vh', paddingBottom: totalItems > 0 ? 160 : 80, background: 'var(--bg-body)' }}>
      {/* Header Fixo Transparente */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40,
        padding: '1rem 1.5rem',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(0,0,0,0.05)'
      }}>
        <UtensilsCrossed size={18} color="var(--primary)" />
        <span style={{ color: 'var(--primary)', fontWeight: 900, fontSize: '0.9rem', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          Marmitaria
        </span>
      </div>

      {loading && <SkeletonHero />}

      {error && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '8rem 1rem', textAlign: 'center' }}>
          <AlertCircle size={48} color="#ef4444" />
          <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          <button className="btn-secondary" onClick={() => window.location.reload()}>Tentar novamente</button>
        </div>
      )}

      {!loading && !error && (!menuData || !menuData.menu) && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '8rem 1rem', textAlign: 'center' }}>
          <UtensilsCrossed size={64} style={{ opacity: 0.2, color: 'var(--primary)' }} />
          <h2 className="font-display" style={{ color: 'var(--text-primary)', fontSize: '1.6rem', fontWeight: 700 }}>Cardápio Fechado</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 280 }}>Ainda não publicamos o prato de hoje. Volte mais tarde!</p>
        </div>
      )}

      {!loading && !error && menuData?.menu && (
        <>
          {/* Hero Banner (O Prato do Dia) */}
          <div style={{ 
            width: '100%', 
            minHeight: '45vh', 
            position: 'relative', 
            backgroundImage: `url(${menuData.menu.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80'})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: '2rem 1.5rem',
            marginTop: '3.5rem' // Offset for fixed header
          }}>
            {/* Dark overlay for text readability */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,0.85) 100%)' }} />
            
            <div style={{ position: 'relative', zIndex: 10, maxWidth: 640, margin: '0 auto', width: '100%' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--primary)', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: 999, fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
                <Clock size={14} /> Cardápio de Hoje
              </span>
              <h1 className="font-display" style={{ fontSize: '2.5rem', fontWeight: 900, color: '#fff', margin: '0 0 0.5rem 0', lineHeight: 1.1, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
                {menuData.menu.title}
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.05rem', lineHeight: 1.5, textShadow: '0 1px 4px rgba(0,0,0,0.5)', maxWidth: '90%' }}>
                {menuData.menu.description}
              </p>
            </div>
          </div>

          <div style={{ maxWidth: 640, margin: '0 auto', padding: '2rem 1rem' }}>
            {/* Escolha o Tamanho */}
            {marmitaSizes.length > 0 && (
              <section style={{ marginBottom: '3rem' }}>
                <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>
                  Escolha o tamanho
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {marmitaSizes.map(sizeItem => {
                    const available = sizeItem.stock_limit - sizeItem.sold_count;
                    const isOutOfStock = available <= 0;
                    return (
                      <motion.button
                        key={sizeItem.id}
                        whileHover={{ scale: isOutOfStock ? 1 : 1.01 }}
                        whileTap={{ scale: isOutOfStock ? 1 : 0.98 }}
                        onClick={() => !isOutOfStock && handleOpenModal(sizeItem, false)}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '1.25rem 1.5rem',
                          borderRadius: 'var(--radius-xl)',
                          background: 'var(--surface)',
                          border: '2px solid var(--border-light)',
                          cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                          opacity: isOutOfStock ? 0.6 : 1,
                          boxShadow: 'var(--shadow-sm)',
                          transition: 'all 0.2s',
                        }}
                      >
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {SIZE_LABELS[sizeItem.size]}
                            {isOutOfStock && <span style={{ color: '#ef4444', fontSize: '0.8rem', background: 'rgba(239,68,68,0.1)', padding: '0.2rem 0.6rem', borderRadius: 999 }}>Esgotado</span>}
                          </div>
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>
                            {sizeItem.size === 'P' && 'Ideal para 1 pessoa'}
                            {sizeItem.size === 'M' && 'Para quem tem mais fome'}
                            {sizeItem.size === 'G' && 'Serve bem 2 pessoas'}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontWeight: 900, fontSize: '1.35rem', color: 'var(--primary)' }}>
                            {formatBRL(sizeItem.price)}
                          </span>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: isOutOfStock ? 'var(--surface-3)' : 'var(--primary-sub)', color: isOutOfStock ? 'var(--text-muted)' : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Plus size={20} />
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Bebidas section */}
            {bebidas.length > 0 && (
              <section>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
                  <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CupSoda size={24} color="#3b82f6" /> Para acompanhar
                  </h2>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                  {bebidas.map(product => (
                    <DrinkCard key={product.product_id} product={product} onClick={(item) => handleOpenModal({ ...item, product_name: product.product_name, image_url: product.image_url }, true)} />
                  ))}
                </div>
              </section>
            )}
            {/* Upcoming Menus Carousel */}
            {upcomingMenus.length > 0 && (
              <section style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border-light)' }}>
                <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>
                  Próximos dias
                </h2>
                <div style={{ 
                  display: 'flex', 
                  gap: '1rem', 
                  overflowX: 'auto', 
                  paddingBottom: '1.5rem',
                  alignItems: 'stretch',
                  scrollSnapType: 'x mandatory',
                  WebkitOverflowScrolling: 'touch',
                  scrollbarWidth: 'none', // Firefox
                  msOverflowStyle: 'none' // IE 10+
                }}>
                  <style>{`
                    div::-webkit-scrollbar { display: none; }
                  `}</style>
                  {upcomingMenus.map(menu => {
                    const dateObj = new Date(menu.menu_date);
                    // Add timezone offset to fix local date rendering
                    dateObj.setMinutes(dateObj.getMinutes() + dateObj.getTimezoneOffset());
                    
                    const dayName = dateObj.toLocaleDateString('pt-BR', { weekday: 'short' });
                    const dateStr = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

                    return (
                      <div 
                        key={menu.id} 
                        style={{ 
                          minWidth: '240px', 
                          scrollSnapAlign: 'start',
                          background: 'var(--surface)', 
                          borderRadius: '16px', 
                          border: '1px solid var(--border-light)',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column'
                        }}
                      >
                        <div style={{ position: 'relative', width: '100%', height: '120px', background: 'var(--surface-3)' }}>
                          {menu.image_url ? (
                            <img src={menu.image_url} alt={menu.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                              <UtensilsCrossed size={32} color="var(--text-muted)" opacity={0.5} />
                            </div>
                          )}
                        </div>
                        <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                              {dayName}, {dateStr}
                            </div>
                            <h4 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem', lineHeight: 1.2 }}>
                              {menu.title}
                            </h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: 0 }}>
                              {menu.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </>
      )}

      {/* Modal de Detalhes / Observação */}
      <ProductModal 
        selectedItem={selectedItem}
        isDrink={isDrinkModal}
        isOpen={!!selectedItem} 
        onClose={() => setSelectedItem(null)}
        adicionais={menuData?.items ? menuData.items.filter(i => i.category === 'adicional') : []}
      />

      {/* Barra de Carrinho Flutuante */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            style={{
              position: 'fixed', bottom: 70, left: 0, right: 0, zIndex: 45,
              padding: '1rem',
              background: 'linear-gradient(to top, rgba(255,255,255,1) 60%, rgba(255,255,255,0) 100%)',
            }}
          >
            <button
              className="btn-primary"
              onClick={() => navigate('/checkout')}
              style={{ width: '100%', maxWidth: 500, margin: '0 auto', display: 'flex', fontSize: '1.1rem', padding: '1.25rem 1.5rem', borderRadius: 'var(--radius-xl)' }}
            >
              <ShoppingCart size={24} />
              <span style={{ flex: 1, textAlign: 'left', fontWeight: 700, marginLeft: '0.5rem' }}>
                Ver Sacola ({totalItems})
              </span>
              <span style={{ fontWeight: 900 }}>{formatBRL(total)}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <BottomNav />
    </div>
  );
}
