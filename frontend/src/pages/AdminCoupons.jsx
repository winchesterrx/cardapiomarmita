import { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, Edit2, CheckCircle, XCircle, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

export default function AdminCoupons() {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  
  const [form, setForm] = useState({
    code: '',
    type: 'fixed',
    value: '',
    is_active: true
  });

  const loadCoupons = async () => {
    try {
      const { data } = await api.get('/coupons');
      setCoupons(data);
    } catch (err) {
      toast.error('Erro ao carregar cupons.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCoupons(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code) return toast.error('Código é obrigatório');
    
    try {
      if (editingId) {
        await api.put(`/coupons/${editingId}`, form);
        toast.success('Cupom atualizado!');
      } else {
        await api.post('/coupons', form);
        toast.success('Cupom criado!');
      }
      setEditingId(null);
      setForm({ code: '', type: 'fixed', value: '', is_active: true });
      loadCoupons();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao salvar cupom');
    }
  };

  const handleEdit = (c) => {
    setEditingId(c.id);
    setForm({
      code: c.code,
      type: c.type,
      value: c.value || '',
      is_active: c.is_active === 1 || c.is_active === true
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja excluir este cupom?')) return;
    try {
      await api.delete(`/coupons/${id}`);
      toast.success('Excluído com sucesso');
      loadCoupons();
    } catch {
      toast.error('Erro ao excluir');
    }
  };

  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: 900, margin: '0 auto' }}>
      <button className="btn-ghost" onClick={() => navigate('/admin')} style={{ marginBottom: '1.5rem' }}>
        <ChevronLeft size={16} /> Voltar ao Painel
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <Tag size={28} color="var(--primary)" />
        <h2 className="font-display" style={{ fontSize: '1.8rem', color: 'var(--text-primary)' }}>
          Cupons de Desconto
        </h2>
      </div>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>
          {editingId ? 'Editar Cupom' : 'Novo Cupom'}
        </h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Código</label>
            <input type="text" className="input-field" value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} placeholder="EX: FRETEGRATIS" required />
          </div>
          <div style={{ flex: '1 1 150px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Tipo</label>
            <select className="input-field" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
              <option value="fixed">Fixo (R$)</option>
              <option value="percentage">Porcentagem (%)</option>
              <option value="free_shipping">Frete Grátis</option>
            </select>
          </div>
          {form.type !== 'free_shipping' && (
            <div style={{ flex: '1 1 120px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Valor</label>
              <input type="number" step="0.01" className="input-field" value={form.value} onChange={e => setForm({...form, value: e.target.value})} required={form.type !== 'free_shipping'} />
            </div>
          )}
          <div style={{ flex: '0 1 auto', alignSelf: 'center', marginBottom: '0.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} style={{ width: 16, height: 16 }} />
              Ativo
            </label>
          </div>
          <div style={{ flex: '1 1 100px', display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary" style={{ flex: 1, padding: '0.75rem' }}>
              {editingId ? <Save size={16} /> : <Plus size={16} />} {editingId ? 'Salvar' : 'Adicionar'}
            </button>
            {editingId && (
              <button type="button" className="btn-ghost" onClick={() => { setEditingId(null); setForm({ code: '', type: 'fixed', value: '', is_active: true }); }}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: 'var(--surface-hover)', borderBottom: '1px solid var(--border-light)' }}>
            <tr>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Código</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Tipo</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Valor</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '1rem', textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum cupom cadastrado.</td></tr>
            ) : coupons.map(c => (
              <tr key={c.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '1rem', fontWeight: 600 }}>{c.code}</td>
                <td style={{ padding: '1rem' }}>
                  {c.type === 'fixed' ? 'Fixo' : c.type === 'percentage' ? 'Porcentagem' : 'Frete Grátis'}
                </td>
                <td style={{ padding: '1rem' }}>
                  {c.type === 'fixed' ? `R$ ${Number(c.value).toFixed(2)}` : c.type === 'percentage' ? `${c.value}%` : '-'}
                </td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  {c.is_active ? <CheckCircle size={18} color="#10b981" /> : <XCircle size={18} color="#ef4444" />}
                </td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>
                  <button className="btn-ghost" onClick={() => handleEdit(c)} style={{ padding: '0.4rem', marginRight: '0.5rem', color: 'var(--primary)' }}><Edit2 size={16} /></button>
                  <button className="btn-danger" onClick={() => handleDelete(c.id)} style={{ padding: '0.4rem' }}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Needed icon that I missed in import
function Save(props) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={props.size||24} height={props.size||24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>;
}
