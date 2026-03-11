import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/calculations';
import { Plus, X, Clock, AlertTriangle, CheckCircle, Truck, Loader, Edit3, Trash2, ArrowUp, ArrowDown } from 'lucide-react';

const STATUSES = [
  { value: 'aguardando', label: 'Aguardando', icon: Clock, cls: 'badge-yellow' },
  { value: 'imprimindo', label: 'Imprimindo', icon: Loader, cls: 'badge-blue' },
  { value: 'pronto', label: 'Pronto', icon: CheckCircle, cls: 'badge-green' },
  { value: 'enviado', label: 'Enviado', icon: Truck, cls: 'badge-gray' },
];

const EMPTY_ORDER = {
  productName: '', quantity: 1, deadline: '',
  status: 'aguardando', printMinutes: 120, totalValue: 0, netProfit: 0,
};

function isLate(deadline) {
  if (!deadline) return false;
  return new Date(deadline + 'T23:59:59') < new Date();
}

function isRisk(deadline) {
  if (!deadline) return false;
  const diff = new Date(deadline + 'T23:59:59') - new Date();
  return diff >= 0 && diff < 2 * 24 * 60 * 60 * 1000;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('pt-BR');
}

export default function QueuePage() {
  const { orders, products, addOrder, updateOrder, deleteOrder } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ORDER);

  const setF = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const openAdd = () => { setForm(EMPTY_ORDER); setEditingId(null); setShowModal(true); };
  const openEdit = (o) => {
    setForm({ productName: o.productName, quantity: o.quantity, deadline: o.deadline || '',
      status: o.status, printMinutes: o.printMinutes || 120, totalValue: o.totalValue || 0, netProfit: o.netProfit || 0 });
    setEditingId(o.id);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.productName.trim()) return;
    const data = { ...form, quantity: Number(form.quantity), printMinutes: Number(form.printMinutes),
      totalValue: Number(form.totalValue), netProfit: Number(form.netProfit) };
    if (editingId) updateOrder(editingId, data);
    else addOrder(data);
    setShowModal(false);
  };

  const handleProductSelect = (e) => {
    const p = products.find(pr => pr.id === e.target.value);
    if (p) setF('productName', p.name);
  };

  // Sort: active first (non-sent), then by deadline
  const activeOrders = orders
    .filter(o => o.status !== 'enviado')
    .sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });

  const sentOrders = orders.filter(o => o.status === 'enviado');

  const totalQueueMinutes = activeOrders.reduce((sum, o) =>
    ['aguardando', 'imprimindo'].includes(o.status)
      ? sum + (o.printMinutes || 120) * (o.quantity || 1)
      : sum, 0);
  const queueHours = Math.floor(totalQueueMinutes / 60);
  const queueMins = totalQueueMinutes % 60;

  const lateCount = activeOrders.filter(o => isLate(o.deadline)).length;
  const riskCount = activeOrders.filter(o => isRisk(o.deadline) && !isLate(o.deadline)).length;

  const statusInfo = (v) => STATUSES.find(s => s.value === v) || STATUSES[0];

  const nextStatus = (current) => {
    const idx = STATUSES.findIndex(s => s.value === current);
    return idx < STATUSES.length - 1 ? STATUSES[idx + 1].value : current;
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">📋 Fila de Produção</h1>
            <p className="page-subtitle">{activeOrders.length} pedido{activeOrders.length !== 1 ? 's' : ''} em aberto</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Novo Pedido
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="card-title">Em fila</div>
          <div className="card-value">{activeOrders.length}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="card-title">Tempo total</div>
          <div className="card-value" style={{ fontSize: 20 }}>{queueHours}h{queueMins > 0 ? ` ${queueMins}m` : ''}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', borderColor: lateCount > 0 ? '#ef444440' : '' }}>
          <div className="card-title">Atrasados</div>
          <div className={`card-value ${lateCount > 0 ? 'danger' : ''}`}>{lateCount}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', borderColor: riskCount > 0 ? '#f59e0b40' : '' }}>
          <div className="card-title">Em risco (48h)</div>
          <div className={`card-value ${riskCount > 0 ? 'warning' : ''}`}>{riskCount}</div>
        </div>
      </div>

      {lateCount > 0 && (
        <div className="alert alert-danger" style={{ marginBottom: 16 }}>
          <AlertTriangle size={16} />
          <strong>{lateCount} pedido{lateCount > 1 ? 's atrasados' : ' atrasado'}!</strong> Verifique os pedidos em vermelho abaixo.
        </div>
      )}

      {orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <Clock size={48} color="var(--text-muted)" style={{ marginBottom: 16 }} />
          <h3 style={{ marginBottom: 8 }}>Nenhum pedido registrado</h3>
          <p className="text-secondary" style={{ marginBottom: 20 }}>
            Registre pedidos para organizar sua fila de produção.
          </p>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Registrar primeiro pedido
          </button>
        </div>
      ) : (
        <>
          {activeOrders.length > 0 && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-title" style={{ marginBottom: 16 }}>Pedidos Ativos — ordenados por prazo</div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Qtd</th>
                      <th>Prazo</th>
                      <th>Status</th>
                      <th>Impressão</th>
                      <th>Valor</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeOrders.map(o => {
                      const late = isLate(o.deadline);
                      const risk = isRisk(o.deadline);
                      const st = statusInfo(o.status);
                      return (
                        <tr key={o.id} style={{ background: late ? '#ef444408' : risk ? '#f59e0b08' : '' }}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              {late && <AlertTriangle size={14} color="var(--danger)" />}
                              {risk && !late && <AlertTriangle size={14} color="var(--warning)" />}
                              <span style={{ fontWeight: 600, color: late ? 'var(--danger)' : 'var(--text-primary)' }}>
                                {o.productName}
                              </span>
                            </div>
                          </td>
                          <td>{o.quantity}</td>
                          <td style={{ color: late ? 'var(--danger)' : risk ? 'var(--warning)' : 'var(--text-secondary)' }}>
                            {formatDate(o.deadline)}
                            {late && <span style={{ fontSize: 10, display: 'block' }}>ATRASADO</span>}
                          </td>
                          <td>
                            <span className={`badge ${st.cls}`}>{st.label}</span>
                          </td>
                          <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                            {Math.floor((o.printMinutes || 120) * (o.quantity || 1) / 60)}h
                            {((o.printMinutes || 120) * (o.quantity || 1)) % 60 > 0
                              ? ` ${((o.printMinutes || 120) * (o.quantity || 1)) % 60}min` : ''}
                          </td>
                          <td style={{ fontWeight: 600 }}>{o.totalValue ? formatCurrency(o.totalValue) : '—'}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 4 }}>
                              {o.status !== 'enviado' && (
                                <button className="btn btn-secondary btn-sm" title="Avançar status"
                                  onClick={() => updateOrder(o.id, { status: nextStatus(o.status) })}>
                                  <ArrowUp size={12} />
                                </button>
                              )}
                              <button className="btn btn-icon btn-sm" onClick={() => openEdit(o)}><Edit3 size={13} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => deleteOrder(o.id)}><Trash2 size={13} /></button>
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

          {sentOrders.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>
                ✅ Enviados ({sentOrders.length})
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Produto</th><th>Qtd</th><th>Prazo</th><th>Lucro</th><th></th></tr>
                  </thead>
                  <tbody>
                    {sentOrders.map(o => (
                      <tr key={o.id} style={{ opacity: 0.65 }}>
                        <td>{o.productName}</td>
                        <td>{o.quantity}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{formatDate(o.deadline)}</td>
                        <td style={{ color: 'var(--neon)' }}>{o.netProfit ? formatCurrency(o.netProfit) : '—'}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteOrder(o.id)}><Trash2 size={13} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal fade-in">
            <div className="modal-header">
              <h2 className="modal-title">{editingId ? 'Editar Pedido' : 'Novo Pedido'}</h2>
              <button className="btn btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>

            {products.length > 0 && (
              <div className="form-group">
                <label className="form-label">Selecionar produto salvo</label>
                <select className="form-input" onChange={handleProductSelect} defaultValue="">
                  <option value="" disabled>Escolha um produto...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Nome do produto*</label>
              <input className="form-input" placeholder="Ex: Suporte de celular" value={form.productName}
                onChange={e => setF('productName', e.target.value)} />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Quantidade*</label>
                <input type="number" min="1" className="form-input" value={form.quantity}
                  onChange={e => setF('quantity', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Prazo de entrega</label>
                <input type="date" className="form-input" value={form.deadline}
                  onChange={e => setF('deadline', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Impressão por unidade (min)</label>
                <input type="number" min="1" className="form-input" value={form.printMinutes}
                  onChange={e => setF('printMinutes', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input" value={form.status} onChange={e => setF('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Valor total (R$)</label>
                <input type="number" step="0.01" className="form-input" value={form.totalValue}
                  onChange={e => setF('totalValue', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Lucro estimado (R$)</label>
                <input type="number" step="0.01" className="form-input" value={form.netProfit}
                  onChange={e => setF('netProfit', e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary flex-1" onClick={handleSave}>
                {editingId ? 'Salvar' : 'Registrar pedido'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
