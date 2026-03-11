import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calcCapacity, formatCurrency } from '../utils/calculations';
import { Gauge, AlertTriangle, CheckCircle, Printer, Clock } from 'lucide-react';

export default function CapacityPage() {
  const { settings, orders } = useApp();
  const [inputs, setInputs] = useState({
    hoursPerDay: settings.hoursPerDay || 8,
    numPrinters: settings.numPrinters || 1,
    avgPrintMinutes: 120,
  });

  const set = (k, v) => setInputs(prev => ({ ...prev, [k]: v }));

  const cap = calcCapacity({
    hoursPerDay: Number(inputs.hoursPerDay),
    numPrinters: Number(inputs.numPrinters),
    avgPrintMinutes: Number(inputs.avgPrintMinutes),
  });

  // Open orders demand
  const openOrders = orders.filter(o => ['aguardando', 'imprimindo'].includes(o.status));
  const monthlyDemand = openOrders.reduce((s, o) => s + (o.quantity || 1), 0);
  const overCapacity = cap && monthlyDemand > cap.unitsPerMonth;
  const demandPct = cap ? Math.min(130, (monthlyDemand / Math.max(cap.unitsPerMonth, 1)) * 100) : 0;

  return (
    <div className="page-wrapper fade-in">
      <div className="page-header">
        <h1 className="page-title">⚙️ Capacidade Produtiva</h1>
        <p className="page-subtitle">Saiba quantas peças você consegue produzir</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
        {/* Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Configuração da Impressora</div>

            <div className="form-group">
              <label className="form-label">
                <Printer size={13} style={{ display: 'inline', marginRight: 4 }} />
                Número de impressoras
              </label>
              <input type="number" min="1" className="form-input" value={inputs.numPrinters}
                onChange={e => set('numPrinters', e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Clock size={13} style={{ display: 'inline', marginRight: 4 }} />
                Horas por dia ligada
              </label>
              <input type="number" min="1" max="24" className="form-input" value={inputs.hoursPerDay}
                onChange={e => set('hoursPerDay', e.target.value)} />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">⏱ Tempo médio de impressão por peça (minutos)</label>
              <input type="number" min="1" className="form-input" value={inputs.avgPrintMinutes}
                onChange={e => set('avgPrintMinutes', e.target.value)} />
            </div>
          </div>

          {/* Demand info */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>Demanda Atual</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Pedidos em aberto (aguardando + imprimindo):
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-primary)' }}>
              {monthlyDemand} <span style={{ fontSize: 14, fontWeight: 400 }}>peças</span>
            </div>
          </div>
        </div>

        {/* Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {cap ? (
            <>
              <div className="grid-3">
                <MetricCard title="Peças / dia" value={cap.unitsPerDay} unit="" neon />
                <MetricCard title="Peças / mês" value={cap.unitsPerMonth} unit="" neon />
                <MetricCard title="Pedidos simultâneos" value={cap.simultaneousOrders} unit="" />
              </div>

              {/* Capacity bar */}
              <div className="card">
                <div className="card-title" style={{ marginBottom: 16 }}>
                  {overCapacity ? '🔴 Capacidade Excedida!' : '🟢 Capacidade Disponível'}
                </div>

                {overCapacity && (
                  <div className="alert alert-danger" style={{ marginBottom: 16 }}>
                    <AlertTriangle size={16} />
                    <div>
                      <strong>Atenção! Demanda supera capacidade.</strong>
                      <br />
                      Você tem {monthlyDemand} peças em fila, mas consegue produzir apenas {cap.unitsPerMonth}/mês.
                      Considere adquirir mais uma impressora ou aumentar as horas de operação.
                    </div>
                  </div>
                )}

                {!overCapacity && monthlyDemand > 0 && (
                  <div className="alert alert-success" style={{ marginBottom: 16 }}>
                    <CheckCircle size={16} />
                    <div>
                      Ótimo! Sua capacidade está dentro do limite. Você ainda pode atender mais{' '}
                      <strong>{cap.unitsPerMonth - monthlyDemand} peças</strong> este mês.
                    </div>
                  </div>
                )}

                <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)' }}>
                  <span>Demanda: {monthlyDemand} peças</span>
                  <span>Capacidade: {cap.unitsPerMonth} peças/mês</span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${overCapacity ? 'danger' : demandPct > 80 ? 'warning' : ''}`}
                    style={{ width: `${Math.min(100, demandPct)}%` }}
                  />
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
                  {demandPct.toFixed(0)}% da capacidade utilizada
                </div>
              </div>

              {/* ROI hint */}
              <div className="card" style={{ borderColor: 'var(--border-accent)' }}>
                <div className="card-title" style={{ marginBottom: 12 }}>💡 Dica de Crescimento</div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  Com {Number(inputs.numPrinters) + 1} impressoras, você produziria{' '}
                  <strong style={{ color: 'var(--neon)' }}>
                    {calcCapacity({ ...inputs, numPrinters: Number(inputs.numPrinters) + 1 })?.unitsPerMonth || 0} peças/mês
                  </strong>.
                  Acesse o <strong>Simulador</strong> para calcular quando compensa comprar mais uma.
                </p>
              </div>
            </>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <Gauge size={40} color="var(--text-muted)" style={{ marginBottom: 12 }} />
              <p className="text-secondary">Informe o tempo médio de impressão para calcular a capacidade.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, unit, neon }) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div className="card-title">{title}</div>
      <div className={`card-value ${neon ? 'neon' : ''}`} style={{ fontSize: 32 }}>
        {value}
        {unit && <span style={{ fontSize: 14, fontWeight: 400, marginLeft: 4 }}>{unit}</span>}
      </div>
    </div>
  );
}
