import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { calcAll, formatCurrency, formatPct } from '../utils/calculations';
import { Plus, Trash2, Edit3, X, Upload, Star, Zap, Package } from 'lucide-react';

const PLATFORMS = ['Shopee', 'Mercado Livre', 'Outro'];
const STATUSES = [
  { value: 'ativo', label: 'Ativo', cls: 'badge-green' },
  { value: 'pausado', label: 'Pausado', cls: 'badge-yellow' },
  { value: 'esgotado', label: 'Esgotado', cls: 'badge-red' },
];

const EMPTY_FORM = {
  name: '', printMinutes: 120, weightG: 50, salePrice: 0,
  platform: 'Shopee', status: 'ativo', photo: null,
};

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct, settings } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [sortBy, setSortBy] = useState('margin');
  const fileRef = useRef();

  const globalInputs = {
    kWhPrice: settings.kWhPrice,
    pricePerKg: settings.pricePerKg,
    wattsW: settings.wattsW,
    setupMinutes: settings.setupMinutes,
    hourlyRate: settings.hourlyRate,
    feePct: settings.feePct,
    packagingCost: 2,
  };

  const getProductResult = (p) => calcAll({
    ...globalInputs,
    printHours: Math.floor(p.printMinutes / 60),
    printMinutes: p.printMinutes % 60,
    weightG: p.weightG,
    salePrice: p.salePrice,
  });

  const enriched = products.map(p => ({
    ...p,
    result: getProductResult(p),
  }));

  const sorted = [...enriched].sort((a, b) => {
    if (sortBy === 'margin') return b.result.marginPct - a.result.marginPct;
    if (sortBy === 'profit') return b.result.netProfit - a.result.netProfit;
    if (sortBy === 'efficiency') return b.result.profitPerHour - a.result.profitPerHour;
    if (sortBy === 'speed') return a.printMinutes - b.printMinutes;
    return 0;
  });

  const setF = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const openAdd = () => { setForm(EMPTY_FORM); setEditingId(null); setShowModal(true); };
  const openEdit = (p) => {
    setForm({ name: p.name, printMinutes: p.printMinutes, weightG: p.weightG,
      salePrice: p.salePrice, platform: p.platform, status: p.status, photo: p.photo });
    setEditingId(p.id);
    setShowModal(true);
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setF('photo', ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    const data = { ...form, printMinutes: Number(form.printMinutes),
      weightG: Number(form.weightG), salePrice: Number(form.salePrice) };
    if (editingId) updateProduct(editingId, data);
    else addProduct(data);
    setShowModal(false);
  };

  const statusInfo = (v) => STATUSES.find(s => s.value === v) || STATUSES[0];
  const efficiencyScore = (r) => Math.min(100, Math.max(0, (r.profitPerHour / 50) * 100)).toFixed(0);

  return (
    <div className="page-wrapper fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">📦 Catálogo de Produtos</h1>
            <p className="page-subtitle">{products.length} produto{products.length !== 1 ? 's' : ''} cadastrado{products.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Novo Produto
          </button>
        </div>
      </div>

      {/* Sort controls */}
      {products.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', alignSelf: 'center' }}>Ordenar por:</span>
          {[
            { k: 'margin', l: '📈 Margem' },
            { k: 'profit', l: '💰 Lucro' },
            { k: 'efficiency', l: '⚡ Lucro/hora' },
            { k: 'speed', l: '🚀 Mais rápido' },
          ].map(({ k, l }) => (
            <button key={k} className={`btn btn-sm ${sortBy === k ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSortBy(k)}>
              {l}
            </button>
          ))}
        </div>
      )}

      {products.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <Package size={48} color="var(--text-muted)" style={{ marginBottom: 16 }} />
          <h3 style={{ marginBottom: 8 }}>Nenhum produto cadastrado</h3>
          <p className="text-secondary" style={{ marginBottom: 20 }}>
            Cadastre seus produtos para ver quais são mais rentáveis.
          </p>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Cadastrar primeiro produto
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Header recommendation */}
          {sorted[0] && sorted[0].result.profitPerHour > 0 && (
            <div className="alert alert-success" style={{ marginBottom: 8 }}>
              <Star size={16} />
              <div>
                <strong>{sorted[0].name}</strong> é seu produto mais{' '}
                {sortBy === 'speed' ? 'rápido de imprimir' : 'rentável'} —{' '}
                {sortBy === 'efficiency' || sortBy === 'profit'
                  ? `${formatCurrency(sorted[0].result.profitPerHour)}/hora`
                  : `${formatPct(sorted[0].result.marginPct)} de margem`}.
                Priorize ele!
              </div>
            </div>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Plataforma</th>
                  <th>Status</th>
                  <th>Preço</th>
                  <th>Custo</th>
                  <th>Lucro</th>
                  <th>Margem</th>
                  <th>Lucro/hora</th>
                  <th>Score</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((p) => {
                  const r = p.result;
                  const st = statusInfo(p.status);
                  const score = efficiencyScore(r);
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {p.photo
                            ? <img src={p.photo} alt={p.name} className="photo-preview" style={{ width: 40, height: 40 }} />
                            : <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Package size={16} color="var(--text-muted)" />
                              </div>
                          }
                          <div>
                            <div style={{ fontWeight: 600 }}>{p.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {Math.floor(p.printMinutes / 60)}h{p.printMinutes % 60 > 0 ? ` ${p.printMinutes % 60}min` : ''} · {p.weightG}g
                            </div>
                          </div>
                        </div>
                      </td>
                      <td><span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{p.platform}</span></td>
                      <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(p.salePrice)}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatCurrency(r.totalCost)}</td>
                      <td style={{ fontWeight: 700, color: r.netProfit >= 0 ? 'var(--neon)' : 'var(--danger)' }}>
                        {formatCurrency(r.netProfit)}
                      </td>
                      <td style={{ color: r.marginPct >= 30 ? 'var(--neon)' : r.marginPct >= 0 ? 'var(--warning)' : 'var(--danger)' }}>
                        {formatPct(r.marginPct)}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatCurrency(r.profitPerHour)}/h</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-bar" style={{ width: 50 }}>
                            <div className={`progress-fill ${score < 30 ? 'danger' : score < 60 ? 'warning' : ''}`}
                              style={{ width: `${score}%` }} />
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{score}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-icon btn-sm" onClick={() => openEdit(p)}><Edit3 size={13} /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal fade-in">
            <div className="modal-header">
              <h2 className="modal-title">{editingId ? 'Editar Produto' : 'Novo Produto'}</h2>
              <button className="btn btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>

            {/* Photo upload */}
            <div
              className="photo-upload"
              style={{ marginBottom: 16 }}
              onClick={() => fileRef.current?.click()}
            >
              {form.photo
                ? <img src={form.photo} alt="preview" style={{ maxHeight: 120, borderRadius: 8 }} />
                : <div>
                    <Upload size={24} color="var(--text-muted)" style={{ marginBottom: 8 }} />
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Clique para adicionar foto</div>
                  </div>
              }
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
            </div>

            <div className="form-group">
              <label className="form-label">Nome do produto*</label>
              <input className="form-input" placeholder="Ex: Suporte para fone" value={form.name}
                onChange={e => setF('name', e.target.value)} />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Tempo impressão (min)*</label>
                <input type="number" min="1" className="form-input" value={form.printMinutes}
                  onChange={e => setF('printMinutes', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Peso filamento (g)*</label>
                <input type="number" min="1" className="form-input" value={form.weightG}
                  onChange={e => setF('weightG', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Preço de venda (R$)*</label>
                <input type="number" min="0" step="0.01" className="form-input" value={form.salePrice}
                  onChange={e => setF('salePrice', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Plataforma</label>
                <select className="form-input" value={form.platform} onChange={e => setF('platform', e.target.value)}>
                  {PLATFORMS.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={form.status} onChange={e => setF('status', e.target.value)}>
                {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button className="btn btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary flex-1" onClick={handleSave}>
                {editingId ? 'Salvar alterações' : 'Cadastrar produto'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
