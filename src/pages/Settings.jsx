import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Save, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  const { settings, setSettings } = useApp();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => { setForm(settings); }, [settings]);

  const setF = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = () => {
    setSettings({
      ...form,
      kWhPrice: Number(form.kWhPrice),
      pricePerKg: Number(form.pricePerKg),
      wattsW: Number(form.wattsW),
      setupMinutes: Number(form.setupMinutes),
      hourlyRate: Number(form.hourlyRate),
      feePct: Number(form.feePct),
      hoursPerDay: Number(form.hoursPerDay),
      numPrinters: Number(form.numPrinters),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="page-wrapper fade-in">
      <div className="page-header">
        <h1 className="page-title">⚙️ Configurações</h1>
        <p className="page-subtitle">Defina os valores padrão usados nos cálculos</p>
      </div>

      <div style={{ maxWidth: 640 }}>
        {saved && (
          <div className="alert alert-success" style={{ marginBottom: 16 }}>
            <CheckCircle size={16} />
            Configurações salvas com sucesso!
          </div>
        )}

        {/* Impressora */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>🖨 Impressora</div>
          <div className="form-group">
            <label className="form-label">Modelo da impressora</label>
            <input className="form-input" placeholder="Ex: Bambu Lab A1" value={form.printerModel || ''}
              onChange={e => setF('printerModel', e.target.value)} />
          </div>
          <div className="grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Número de impressoras</label>
              <input type="number" min="1" className="form-input" value={form.numPrinters}
                onChange={e => setF('numPrinters', e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Horas por dia ligada</label>
              <input type="number" min="1" max="24" className="form-input" value={form.hoursPerDay}
                onChange={e => setF('hoursPerDay', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Energia */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>⚡ Energia</div>
          <div className="grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Custo do kWh (R$)</label>
              <input type="number" step="0.01" min="0" className="form-input" value={form.kWhPrice}
                onChange={e => setF('kWhPrice', e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Consumo padrão (Watts)</label>
              <input type="number" min="0" className="form-input" value={form.wattsW}
                onChange={e => setF('wattsW', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Filamento */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>🧵 Filamento Principal</div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Preço por kg (R$)</label>
            <input type="number" step="0.01" min="0" className="form-input" value={form.pricePerKg}
              onChange={e => setF('pricePerKg', e.target.value)} />
          </div>
        </div>

        {/* Tempo & serviços */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>🕐 Tempo & Serviços</div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Valor da sua hora (R$/h)</label>
              <input type="number" step="0.01" min="0" className="form-input" value={form.hourlyRate}
                onChange={e => setF('hourlyRate', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Tempo padrão setup + embalar (min)</label>
              <input type="number" min="0" className="form-input" value={form.setupMinutes}
                onChange={e => setF('setupMinutes', e.target.value)} />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Taxa padrão do marketplace (%)</label>
            <input type="number" step="0.1" min="0" max="100" className="form-input" value={form.feePct}
              onChange={e => setF('feePct', e.target.value)} />
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              Shopee ~10-12% · Mercado Livre ~11-16%
            </div>
          </div>
        </div>

        <button className="btn btn-primary w-full" onClick={handleSave} style={{ justifyContent: 'center' }}>
          <Save size={16} /> Salvar configurações
        </button>

        <div style={{ marginTop: 24 }}>
          <div className="card" style={{ borderColor: '#ef444430' }}>
            <div className="card-title" style={{ marginBottom: 12, color: 'var(--danger)' }}>⚠️ Zona de Perigo</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Apagar todos os dados locais (produtos, pedidos e configurações). Esta ação não pode ser desfeita.
            </p>
            <button className="btn btn-danger" onClick={() => {
              if (window.confirm('Tem certeza? Todos os dados serão apagados permanentemente.')) {
                localStorage.clear();
                window.location.reload();
              }
            }}>
              🗑 Apagar todos os dados
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
