import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Trash2, Save, Calendar, Package, Loader2, ImageIcon, ToggleLeft, ToggleRight, Droplets, Utensils, UtensilsCrossed, CupSoda, PenLine, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';

const MARMITA_SIZES = ['P', 'M', 'G'];

function ProductForm({ product, onSave, onCancel }) {
  const [form, setForm] = useState(product || { name: '', description: '', image_url: '', category: 'bebida', is_active: true });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Nome obrigatório.');
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      <h3 style={{ color: 'var(--primary)', marginBottom: '1rem', fontFamily: 'Inter, system-ui, sans-serif', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {product ? <PenLine size={20} /> : <Plus size={20} />}
        {product ? 'Editar Item' : 'Novo Item (Bebida ou Adicional)'}
      </h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <select className="input-field" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
          <option value="bebida">Bebida</option>
          <option value="adicional">Adicional Extra (Ovo, Farofa, etc)</option>
        </select>
        <input className="input-field" placeholder='Nome do item...' value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
        <textarea className="input-field" placeholder="Descrição (opcional)..." value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} style={{ resize: 'vertical' }} />
        <div style={{ position: 'relative' }}>
          <ImageIcon size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input-field" placeholder="URL da foto (https://...)" value={form.image_url || ''} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} style={{ paddingLeft: '2.4rem' }} />
        </div>
        {form.image_url && (
          <img src={form.image_url} alt="Preview" style={{ height: 120, width: '100%', objectFit: 'cover', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} onError={e => e.target.style.display='none'} />
        )}
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <button type="button" onClick={() => setForm(f => ({ ...f, is_active: !f.is_active })) } style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: form.is_active ? 'var(--primary)' : 'var(--text-muted)' }}>
            {form.is_active ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
          </button>
          {form.is_active ? 'Ativo' : 'Inativo'}
        </label>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <button type="submit" className="btn-primary" disabled={saving} style={{ flex: 1 }}>
            {saving ? <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Save size={16} />}
            Salvar
          </button>
          <button type="button" className="btn-secondary" onClick={onCancel}>Cancelar</button>
        </div>
      </form>
    </motion.div>
  );
}

function MenuBuilder({ products }) {
  const [date, setDate]   = useState(new Date().toISOString().slice(0, 10));
  
  // Daily Menu Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  
  // Sizes and Extras
  const [marmitaPrices, setMarmitaPrices] = useState({ P: { price: '', stock: '30' }, M: { price: '', stock: '30' }, G: { price: '', stock: '30' } });
  const [extraItems, setExtraItems] = useState([]);
  
  const [saving, setSaving] = useState(false);
  const bebidas = products.filter(p => p.category === 'bebida' && p.is_active && p.id !== 'prod-dish');
  const adicionais = products.filter(p => p.category === 'adicional' && p.is_active && p.id !== 'prod-dish');

  useEffect(() => {
    api.get(`/menus?date=${date}`)
      .then(({ data }) => {
        if (data.menu) {
          setTitle(data.menu.title || '');
          setDescription(data.menu.description || '');
          setImageUrl(data.menu.image_url || '');
        } else {
          setTitle('');
          setDescription('');
          setImageUrl('');
        }

        if (data.items?.length > 0) {
          const mPrices = { P: { price: '', stock: '30' }, M: { price: '', stock: '30' }, G: { price: '', stock: '30' } };
          const dItems = [];
          
          data.items.forEach(i => {
            if (i.product_id === 'prod-dish') {
              mPrices[i.size] = { price: String(i.price), stock: String(i.stock_limit) };
            } else {
              dItems.push({ product_id: i.product_id, size: 'UN', price: String(i.price), stock_limit: String(i.stock_limit) });
            }
          });
          
          setMarmitaPrices(mPrices);
          setExtraItems(dItems);
        } else {
          setMarmitaPrices({ P: { price: '', stock: '30' }, M: { price: '', stock: '30' }, G: { price: '', stock: '30' } });
          setExtraItems([]);
        }
      })
      .catch(() => {});
  }, [date]);

  const addExtra = (productId) => {
    if (!extraItems.find(i => i.product_id === productId)) {
      setExtraItems(prev => [...prev, { product_id: productId, size: 'UN', price: '', stock_limit: '30' }]);
    }
  };

  const removeExtra = (productId) => {
    setExtraItems(prev => prev.filter(i => i.product_id !== productId));
  };

  const updateExtra = (idx, field, val) => {
    setExtraItems(prev => prev.map((row, i) => i === idx ? { ...row, [field]: val } : row));
  };

  const updateMarmita = (size, field, val) => {
    setMarmitaPrices(prev => ({ ...prev, [size]: { ...prev[size], [field]: val } }));
  };

  const handleSave = async () => {
    if (!title) return toast.error('O título do prato do dia é obrigatório.');
    
    // Construct items array
    const items = [];
    
    // Add valid marmita sizes
    MARMITA_SIZES.forEach(size => {
      const p = marmitaPrices[size];
      if (p.price && !isNaN(p.price)) {
        items.push({
          product_id: 'prod-dish',
          size: size,
          price: Number(p.price),
          stock_limit: Number(p.stock) || 30
        });
      }
    });

    if (items.length === 0) return toast.error('Defina o preço de pelo menos um tamanho de marmita (P, M ou G).');

    // Add valid extras
    extraItems.forEach(d => {
      if (d.price && !isNaN(d.price)) {
        items.push({
          product_id: d.product_id,
          size: 'UN',
          price: Number(d.price),
          stock_limit: Number(d.stock_limit) || 30
        });
      }
    });

    setSaving(true);
    try {
      await api.post('/menus', {
        date,
        title,
        description,
        image_url: imageUrl,
        items
      });
      toast.success('Cardápio publicado com sucesso!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  const addedExtraIds = extraItems.map(i => i.product_id);

  return (
    <div>
      <h3 style={{ color: 'var(--primary)', fontFamily: 'Inter, system-ui, sans-serif', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Calendar size={22} /> Montar Cardápio do Dia
      </h3>
      <div style={{ marginBottom: '1.5rem', maxWidth: 200 }}>
        <input type="date" className="input-field" value={date} onChange={e => setDate(e.target.value)} />
      </div>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', borderTop: '3px solid var(--primary)' }}>
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-primary)', fontWeight: 700 }}>
          <UtensilsCrossed size={18} color="var(--primary)" /> Dados do Prato Principal
        </h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Título do Prato *</label>
            <input className="input-field" placeholder="Ex: Feijoada Completa" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Descrição</label>
            <textarea className="input-field" placeholder="Ex: Arroz, feijão, couve, torresmo..." value={description} onChange={e => setDescription(e.target.value)} rows={2} style={{ resize: 'vertical' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>URL da Imagem (Banner)</label>
            <div style={{ position: 'relative' }}>
              <ImageIcon size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input-field" placeholder="https://..." value={imageUrl} onChange={e => setImageUrl(e.target.value)} style={{ paddingLeft: '2.4rem' }} />
            </div>
          </div>
          {imageUrl && (
            <img src={imageUrl} alt="Banner Preview" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 'var(--radius-lg)' }} onError={e => e.target.style.display='none'} />
          )}
        </div>

        <div className="divider" style={{ margin: '1.5rem 0' }} />

        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-primary)', fontWeight: 700 }}>
          Tamanhos e Preços
        </h4>
        
        <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 1fr', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', fontWeight: 600 }}>Tam.</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Preço (R$)</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Qtd Max</div>
        </div>
        
        {MARMITA_SIZES.map(size => (
          <div key={size} style={{ display: 'grid', gridTemplateColumns: '60px 1fr 1fr', gap: '0.75rem', marginBottom: '0.5rem', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <span className={`badge size-${size.toLowerCase()}`}>{size}</span>
            </div>
            <input className="input-field" type="number" min="0" step="0.01"
              placeholder="Ex: 18,00"
              value={marmitaPrices[size].price}
              onChange={e => updateMarmita(size, 'price', e.target.value)}
            />
            <input className="input-field" type="number" min="0"
              placeholder="Ex: 30"
              value={marmitaPrices[size].stock}
              onChange={e => updateMarmita(size, 'stock', e.target.value)}
            />
          </div>
        ))}
      </div>

      {/* Extras (Bebidas e Adicionais) */}
      <div style={{ marginBottom: '2rem' }}>
        <p style={{ color: '#3b82f6', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Plus size={16} /> Adicionar Bebidas e Extras ao Cardápio:
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          {bebidas.map(p => (
            <button key={p.id} onClick={() => addExtra(p.id)} disabled={addedExtraIds.includes(p.id)}
              style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: `1px solid ${addedExtraIds.includes(p.id) ? 'rgba(59,130,246,0.2)' : 'var(--border-strong)'}`, background: addedExtraIds.includes(p.id) ? 'rgba(59,130,246,0.1)' : 'var(--surface)', color: addedExtraIds.includes(p.id) ? '#3b82f6' : 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, cursor: addedExtraIds.includes(p.id) ? 'default' : 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              {addedExtraIds.includes(p.id) ? <CheckCircle size={14} /> : <CupSoda size={14} />} {p.name}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {adicionais.map(p => (
            <button key={p.id} onClick={() => addExtra(p.id)} disabled={addedExtraIds.includes(p.id)}
              style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: `1px solid ${addedExtraIds.includes(p.id) ? 'rgba(245,158,11,0.2)' : 'var(--border-strong)'}`, background: addedExtraIds.includes(p.id) ? 'rgba(245,158,11,0.1)' : 'var(--surface)', color: addedExtraIds.includes(p.id) ? '#d97706' : 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, cursor: addedExtraIds.includes(p.id) ? 'default' : 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              {addedExtraIds.includes(p.id) ? <CheckCircle size={14} /> : <Plus size={14} />} {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Items adicionados */}
      {extraItems.length > 0 && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderTop: '3px solid #3b82f6' }}>
          <p style={{ color: '#3b82f6', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Package size={16} /> Bebidas e Adicionais Incluídos no Dia
          </p>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Preço (R$)</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Estoque</div>
          </div>
          
          {extraItems.map((row, idx) => {
            const product = products.find(p => p.id === row.product_id);
            return (
              <div key={row.product_id} style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {product?.category === 'adicional' ? <span style={{ color: '#d97706', fontSize: '0.75rem', marginRight: 4 }}>[Extra]</span> : ''}
                    {product?.name}
                  </span>
                  <button className="btn-danger" onClick={() => removeExtra(row.product_id)} style={{ padding: '0.2rem 0.5rem' }}><Trash2 size={14}/></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <input className="input-field" type="number" min="0" step="0.01" placeholder="Ex: 5,00" value={row.price} onChange={e => updateExtra(idx, 'price', e.target.value)} />
                  <input className="input-field" type="number" min="0" placeholder="Qtd max" value={row.stock_limit} onChange={e => updateExtra(idx, 'stock_limit', e.target.value)} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ width: '100%', padding: '1rem', marginTop: '1rem', fontSize: '1.1rem' }}>
        {saving ? <Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Save size={18} />}
        Publicar Cardápio
      </button>
      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </div>
  );
}

export default function AdminMenu() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState('menu'); // 'menu' | 'products'
  const [editing, setEditing]   = useState(null);   // product being edited, or 'new'

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products/all');
      setProducts(data);
    } catch {
      toast.error('Erro ao carregar produtos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const saveProduct = async (form) => {
    try {
      if (editing === 'new') {
        await api.post('/products', form);
        toast.success('Bebida criada!');
      } else {
        await api.put(`/products/${editing.id}`, form);
        toast.success('Bebida atualizada!');
      }
      setEditing(null);
      load();
    } catch {
      toast.error('Erro ao salvar produto.');
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Desativar este item?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Item desativado.');
      load();
    } catch {
      toast.error('Erro ao desativar.');
    }
  };

  const filteredProducts = products.filter(p => p.id !== 'prod-dish');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-body)' }}>
      {/* Navbar */}
      <nav style={{ background: 'var(--primary)', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', position: 'sticky', top: 0, zIndex: 40, boxShadow: 'var(--shadow-md)' }}>
        <button className="btn-ghost" onClick={() => navigate('/admin')} style={{ padding: '0.5rem', color: '#fff' }}>
          <ArrowLeft size={20} />
        </button>
        <span className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>Gestão de Cardápio</span>
      </nav>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '1.5rem 1rem' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: '0.4rem', boxShadow: 'var(--shadow-sm)' }}>
          {[
            { key: 'menu',     label: '📋 Cardápio do Dia' },
            { key: 'products', label: '🥤 Bebidas Cadastradas' },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                flex: 1, padding: '0.75rem', borderRadius: 'var(--radius-md)',
                border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem',
                background: tab === t.key ? 'var(--primary)' : 'transparent',
                color: tab === t.key ? '#fff' : 'var(--text-secondary)',
                transition: 'all 0.2s',
                boxShadow: tab === t.key ? 'var(--shadow-md)' : 'none'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <Loader2 size={40} color="var(--primary)" style={{ animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
          </div>
        ) : (
          <>
            {tab === 'menu' && <MenuBuilder products={products} />}

            {tab === 'products' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ color: 'var(--primary)', fontFamily: 'Inter, system-ui, sans-serif', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Package size={22} /> Bebidas e Extras
                  </h3>
                  <button className="btn-primary" onClick={() => setEditing('new')} style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
                    <Plus size={16} /> Nova Bebida
                  </button>
                </div>

                {editing && (
                  <ProductForm
                    product={editing === 'new' ? null : editing}
                    onSave={saveProduct}
                    onCancel={() => setEditing(null)}
                  />
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {filteredProducts.map(p => (
                    <motion.div key={p.id} layout className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.name} style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 'var(--radius-md)', flexShrink: 0, border: '1px solid var(--border-light)' }} onError={e => e.target.style.display='none'} />
                      ) : (
                        <div style={{ width: 72, height: 72, background: 'var(--surface-3)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <CupSoda size={24} color="var(--text-muted)" />
                        </div>
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {p.name}
                          <span style={{ fontSize: '0.72rem', color: p.is_active ? '#16a34a' : '#dc2626', background: p.is_active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', padding: '0.2rem 0.5rem', borderRadius: 999, fontWeight: 700 }}>
                            {p.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                        {p.description && <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.description}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                        <button className="btn-secondary" onClick={() => setEditing(p)} style={{ padding: '0.5rem 0.6rem' }}><PenLine size={16} /></button>
                        <button className="btn-danger" onClick={() => deleteProduct(p.id)} style={{ padding: '0.5rem 0.6rem' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
