import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { calcAll, suggestPrices, formatCurrency, formatPct } from '../utils/calculations';
import { Calculator, Zap, Package, Clock, DollarSign, TrendingUp, CheckCircle } from 'lucide-react';

const DEFAULTS = {
  printHours: 2,
  printMinutes: 0,
  weightG: 50,
  packagingCost: 2,
  salePrice: 45,
};

export default function CalculatorPage() {
  const { settings } = useApp();
  const [inputs, setInputs] = useState({
    ...DEFAULTS,
    kWhPrice: settings.kWhPrice,
    pricePerKg: settings.pricePerKg,
    wattsW: settings.wattsW,
    setupMinutes: settings.setupMinutes,
    hourlyRate: settings.hourlyRate,
    feePct: settings.feePct,
  });

  const [result, setResult] = useState(null);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const r = calcAll({
      ...inputs,
      printHours: Number(inputs.printHours),
      printMinutes: Number(inputs.printMinutes),
      weightG: Number(inputs.weightG),
      packagingCost: Number(inputs.packagingCost),
      salePrice: Number(inputs.salePrice),
      kWhPrice: Number(inputs.kWhPrice),
      pricePerKg: Number(inputs.pricePerKg),
      wattsW: Number(inputs.wattsW),
      setupMinutes: Number(inputs.setupMinutes),
      hourlyRate: Number(inputs.hourlyRate),
      feePct: Number(inputs.feePct),
    });
    setResult(r);
    setSuggestions(suggestPrices(r.totalCost, Number(inputs.feePct)));
  }, [inputs]);

  const set = (key, val) => setInputs(prev => ({ ...prev, [key]: val }));

  const isProfit = result && result.netProfit >= 0;

  return (
    <div className="page-wrapper fade-in">
      <div className="page-header">
        <h1 className="page-title">💰 Calculadora de Custo</h1>
        <p className="page-subtitle">Calcule o custo real de cada peça impressa</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* LEFT: Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Print time */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>⏱ Tempo de Impressão</div>
            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Horas</label>
                <input type="number" min="0" className="form-input" value={inputs.printHours}
                  onChange={e => set('printHours', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Minutos</label>
                <input type="number" min="0" max="59" className="form-input" value={inputs.printMinutes}
                  onChange={e => set('printMinutes', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Filament */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>🧵 Filamento</div>
            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Peso usado (g)</label>
                <input type="number" min="0" className="form-input" value={inputs.weightG}
                  onChange={e => set('weightG', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Preço por kg (R$)</label>
                <input type="number" min="0" step="0.01" className="form-input" value={inputs.pricePerKg}
                  onChange={e => set('pricePerKg', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Energy */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>⚡ Energia</div>
            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Custo do kWh (R$)</label>
                <input type="number" min="0" step="0.01" className="form-input" value={inputs.kWhPrice}
                  onChange={e => set('kWhPrice', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Consumo da impressora (W)</label>
                <input type="number" min="0" className="form-input" value={inputs.wattsW}
                  onChange={e => set('wattsW', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Time & Packaging */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>📦 Embalagem & Tempo</div>
            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Setup + embalar (min)</label>
                <input type="number" min="0" className="form-input" value={inputs.setupMinutes}
                  onChange={e => set('setupMinutes', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Custo embalagem (R$)</label>
                <input type="number" min="0" step="0.01" className="form-input" value={inputs.packagingCost}
                  onChange={e => set('packagingCost', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Sale & Marketplace */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>🛒 Venda & Marketplace</div>
            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Preço de venda (R$)</label>
                <input type="number" min="0" step="0.01" className="form-input" value={inputs.salePrice}
                  onChange={e => set('salePrice', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Taxa marketplace (%)</label>
                <input type="number" min="0" max="100" step="0.1" className="form-input" value={inputs.feePct}
                  onChange={e => set('feePct', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Hourly rate */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>🕐 Valor do seu tempo</div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">R$/hora para setup e embalagem</label>
              <input type="number" min="0" step="0.01" className="form-input" value={inputs.hourlyRate}
                onChange={e => set('hourlyRate', e.target.value)} />
            </div>
          </div>
        </div>

        {/* RIGHT: Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Cost breakdown */}
          {result && (
            <div className="card fade-in">
              <div className="card-title" style={{ marginBottom: 16 }}>📊 Detalhamento de Custos</div>
              
              <div className="result-row">
                <span className="result-label">🧵 Filamento</span>
                <span className="result-value">{formatCurrency(result.filamentCost)}</span>
              </div>
              <div className="result-row">
                <span className="result-label">⚡ Energia elétrica</span>
                <span className="result-value">{formatCurrency(result.energyCost)}</span>
              </div>
              <div className="result-row">
                <span className="result-label">📦 Embalagem</span>
                <span className="result-value">{formatCurrency(result.packagingCost)}</span>
              </div>
              <div className="result-row">
                <span className="result-label">🕐 Seu tempo</span>
                <span className="result-value">{formatCurrency(result.timeCost)}</span>
              </div>
              <div className="result-row">
                <span className="result-label" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  💵 Custo total de produção
                </span>
                <span className="result-value" style={{ fontSize: 18 }}>
                  {formatCurrency(result.totalCost)}
                </span>
              </div>

              <hr className="divider" />

              <div className="result-row">
                <span className="result-label">🏪 Taxa marketplace</span>
                <span className="result-value text-warning">{formatCurrency(result.marketplaceFee)}</span>
              </div>
              <div className="result-row">
                <span className="result-label">💰 Lucro líquido</span>
                <span className={`result-value ${isProfit ? 'neon' : 'danger'}`} style={{ fontSize: 20, fontWeight: 800 }}>
                  {formatCurrency(result.netProfit)}
                </span>
              </div>
              <div className="result-row">
                <span className="result-label">📈 Margem percentual</span>
                <span className={`result-value ${isProfit ? 'neon' : 'danger'}`}>
                  {formatPct(result.marginPct)}
                </span>
              </div>
              <div className="result-row">
                <span className="result-label">⏱ Lucro por hora</span>
                <span className={`result-value ${result.profitPerHour >= 20 ? 'neon' : result.profitPerHour >= 0 ? 'warning' : 'danger'}`}>
                  {formatCurrency(result.profitPerHour)}/h
                </span>
              </div>

              {!isProfit && (
                <div className="alert alert-danger" style={{ marginTop: 16, marginBottom: 0 }}>
                  ⚠️ Você está tendo <strong>prejuízo</strong> com este preço! Confira as sugestões abaixo.
                </div>
              )}
              {isProfit && result.marginPct < 20 && (
                <div className="alert alert-warning" style={{ marginTop: 16, marginBottom: 0 }}>
                  💡 Margem baixa — considere aumentar o preço para melhorar a rentabilidade.
                </div>
              )}
            </div>
          )}

          {/* Price suggestions */}
          {suggestions.length > 0 && result && (
            <div className="card fade-in">
              <div className="card-title" style={{ marginBottom: 16 }}>💡 Sugestão de Preços</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {suggestions.map((s) => (
                  <PriceTierCard key={s.label} tier={s} totalHours={result.totalHours} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PriceTierCard({ tier, totalHours }) {
  const colorMap = {
    yellow: { border: '#f59e0b40', bg: '#f59e0b10', text: '#fbbf24', label: '⚡ Preço Mínimo' },
    green:  { border: '#22c55e40', bg: '#22c55e10', text: '#4ade80', label: '⭐ Recomendado' },
    blue:   { border: '#3b82f640', bg: '#3b82f610', text: '#60a5fa', label: '💎 Premium' },
  };
  const style = colorMap[tier.color];
  const profitPerHour = totalHours > 0 ? tier.netProfit / totalHours : 0;

  return (
    <div style={{
      border: `1px solid ${style.border}`,
      background: style.bg,
      borderRadius: 10,
      padding: '14px 16px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: style.text }}>{style.label}</span>
        <span style={{ fontSize: 22, fontWeight: 800, color: style.text }}>
          {formatCurrency(tier.price)}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 20, fontSize: 12, color: 'var(--text-secondary)' }}>
        <span>Lucro: <strong style={{ color: 'var(--text-primary)' }}>{formatCurrency(tier.netProfit)}</strong></span>
        <span>Margem: <strong style={{ color: 'var(--text-primary)' }}>{formatPct(tier.marginPct)}</strong></span>
        <span>Por hora: <strong style={{ color: 'var(--text-primary)' }}>{formatCurrency(profitPerHour)}/h</strong></span>
      </div>
    </div>
  );
}
