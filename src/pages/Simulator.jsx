import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calcAll, simulateVolume, calcPrinterROI, formatCurrency, formatPct } from '../utils/calculations';
import { TrendingUp, TrendingDown, Printer, Package } from 'lucide-react';

export default function SimulatorPage() {
  const { settings, products } = useApp();
  const [activeTab, setActiveTab] = useState(0);

  const baseInputs = {
    kWhPrice: settings.kWhPrice,
    pricePerKg: settings.pricePerKg,
    wattsW: settings.wattsW,
    setupMinutes: settings.setupMinutes,
    hourlyRate: settings.hourlyRate,
    feePct: settings.feePct,
    packagingCost: 2,
  };

  // Tab 1: Price sensitivity
  const [priceProduct, setPriceProduct] = useState('custom');
  const [basePrice, setBasePrice] = useState(50);
  const [priceChangePct, setPriceChangePct] = useState(0);
  const [basePrintMinutes, setBasePrintMinutes] = useState(120);
  const [baseWeightG, setBaseWeightG] = useState(50);

  const selectedProduct = products.find(p => p.id === priceProduct);
  const priceInputs = {
    ...baseInputs,
    printHours: Math.floor((selectedProduct ? selectedProduct.printMinutes : basePrintMinutes) / 60),
    printMinutes: (selectedProduct ? selectedProduct.printMinutes : basePrintMinutes) % 60,
    weightG: selectedProduct ? selectedProduct.weightG : baseWeightG,
    salePrice: selectedProduct ? selectedProduct.salePrice : basePrice,
  };
  const origResult = calcAll(priceInputs);
  const newPrice = (selectedProduct ? selectedProduct.salePrice : basePrice) * (1 + priceChangePct / 100);
  const newResult = calcAll({ ...priceInputs, salePrice: newPrice });
  const profitDiff = newResult.netProfit - origResult.netProfit;

  // Tab 2: Volume
  const [volProduct, setVolProduct] = useState('custom');
  const [volPrice, setVolPrice] = useState(50);
  const [volPrintMin, setVolPrintMin] = useState(120);
  const [volWeightG, setVolWeightG] = useState(50);
  const [monthlyUnits, setMonthlyUnits] = useState(20);

  const volSelProduct = products.find(p => p.id === volProduct);
  const volInputs = {
    ...baseInputs,
    printHours: Math.floor((volSelProduct ? volSelProduct.printMinutes : volPrintMin) / 60),
    printMinutes: (volSelProduct ? volSelProduct.printMinutes : volPrintMin) % 60,
    weightG: volSelProduct ? volSelProduct.weightG : volWeightG,
    salePrice: volSelProduct ? volSelProduct.salePrice : volPrice,
  };
  const volSim = simulateVolume(volInputs, monthlyUnits);

  // Tab 3: 2nd Printer ROI
  const [printerCost, setPrinterCost] = useState(3500);
  const [profitPerUnit2, setProfitPerUnit2] = useState(20);
  const [unitsPerDay2, setUnitsPerDay2] = useState(4);
  const dailyProfit = profitPerUnit2 * unitsPerDay2;
  const roi = calcPrinterROI(printerCost, dailyProfit);

  const tabs = ['💲 Variação de Preço', '📦 Volume de Vendas', '🖨 Segunda Impressora'];

  return (
    <div className="page-wrapper fade-in">
      <div className="page-header">
        <h1 className="page-title">🧪 Simulador de Cenários</h1>
        <p className="page-subtitle">Explore possibilidades antes de tomar decisões</p>
      </div>

      <div className="tabs">
        {tabs.map((t, i) => (
          <button key={i} className={`tab ${activeTab === i ? 'active' : ''}`} onClick={() => setActiveTab(i)}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab 0: Price Sensitivity */}
      {activeTab === 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }} className="fade-in">
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Configuração</div>

            {products.length > 0 && (
              <div className="form-group">
                <label className="form-label">Produto base (opcional)</label>
                <select className="form-input" value={priceProduct} onChange={e => setPriceProduct(e.target.value)}>
                  <option value="custom">Personalizado</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            )}

            {priceProduct === 'custom' && (
              <>
                <div className="form-group">
                  <label className="form-label">Preço atual (R$)</label>
                  <input type="number" className="form-input" value={basePrice} onChange={e => setBasePrice(Number(e.target.value))} />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Impressão (min)</label>
                    <input type="number" className="form-input" value={basePrintMinutes} onChange={e => setBasePrintMinutes(Number(e.target.value))} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Filamento (g)</label>
                    <input type="number" className="form-input" value={baseWeightG} onChange={e => setBaseWeightG(Number(e.target.value))} />
                  </div>
                </div>
              </>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Variação de preço</span>
                <strong style={{ color: priceChangePct >= 0 ? 'var(--neon)' : 'var(--danger)' }}>
                  {priceChangePct >= 0 ? '+' : ''}{priceChangePct}%
                </strong>
              </label>
              <div className="slider-container">
                <input type="range" min="-50" max="100" step="1"
                  value={priceChangePct} onChange={e => setPriceChangePct(Number(e.target.value))} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                <span>-50%</span><span>0</span><span>+100%</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Resultado da Simulação</div>
            
            <CompareRow label="Preço de venda" before={formatCurrency(origResult ? (selectedProduct?.salePrice || basePrice) : 0)} after={formatCurrency(newPrice)} />
            <CompareRow label="Custo total" before={formatCurrency(origResult?.totalCost)} after={formatCurrency(newResult?.totalCost)} neutral />
            <CompareRow label="Taxa marketplace" before={formatCurrency(origResult?.marketplaceFee)} after={formatCurrency(newResult?.marketplaceFee)} />
            <CompareRow label="Lucro líquido" before={formatCurrency(origResult?.netProfit)} after={formatCurrency(newResult?.netProfit)} highlight />
            <CompareRow label="Margem" before={formatPct(origResult?.marginPct)} after={formatPct(newResult?.marginPct)} />

            <hr className="divider" />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>Impacto no lucro</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: profitDiff >= 0 ? 'var(--neon)' : 'var(--danger)' }}>
                {profitDiff >= 0 ? '+' : ''}{formatCurrency(profitDiff)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>por unidade vendida</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Volume */}
      {activeTab === 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }} className="fade-in">
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Configuração</div>

            {products.length > 0 && (
              <div className="form-group">
                <label className="form-label">Produto (opcional)</label>
                <select className="form-input" value={volProduct} onChange={e => setVolProduct(e.target.value)}>
                  <option value="custom">Personalizado</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            )}

            {volProduct === 'custom' && (
              <>
                <div className="form-group">
                  <label className="form-label">Preço de venda (R$)</label>
                  <input type="number" className="form-input" value={volPrice} onChange={e => setVolPrice(Number(e.target.value))} />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Impressão (min)</label>
                    <input type="number" className="form-input" value={volPrintMin} onChange={e => setVolPrintMin(Number(e.target.value))} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Filamento (g)</label>
                    <input type="number" className="form-input" value={volWeightG} onChange={e => setVolWeightG(Number(e.target.value))} />
                  </div>
                </div>
              </>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Unidades por mês</span>
                <strong style={{ color: 'var(--neon)' }}>{monthlyUnits} un.</strong>
              </label>
              <div className="slider-container">
                <input type="range" min="1" max="200" step="1"
                  value={monthlyUnits} onChange={e => setMonthlyUnits(Number(e.target.value))} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                <span>1</span><span>100</span><span>200</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Projeção Mensal</div>
            <BigStat label="Receita bruta" value={formatCurrency(volSim.monthlyRevenue)} color="var(--text-primary)" />
            <BigStat label="Custo total" value={formatCurrency(volSim.monthlyCost)} color="var(--warning)" />
            <BigStat label="Lucro líquido" value={formatCurrency(volSim.monthlyProfit)} color="var(--neon)" large />
            <div style={{ marginTop: 16, padding: '12px 0', borderTop: '1px solid var(--border)', fontSize: 13, color: 'var(--text-secondary)' }}>
              💡 Vendendo {monthlyUnits} unidades/mês, você teria 
              <strong style={{ color: 'var(--neon)' }}> {formatCurrency(volSim.monthlyProfit)}</strong> de lucro líquido.
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 2nd Printer ROI */}
      {activeTab === 2 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }} className="fade-in">
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Dados da Segunda Impressora</div>

            <div className="form-group">
              <label className="form-label">Custo da nova impressora (R$)</label>
              <input type="number" className="form-input" value={printerCost}
                onChange={e => setPrinterCost(Number(e.target.value))} />
            </div>

            <div className="form-group">
              <label className="form-label">Lucro médio por peça (R$)</label>
              <input type="number" step="0.01" className="form-input" value={profitPerUnit2}
                onChange={e => setProfitPerUnit2(Number(e.target.value))} />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Peças produzidas por dia (nova impressora)</label>
              <input type="number" min="1" className="form-input" value={unitsPerDay2}
                onChange={e => setUnitsPerDay2(Number(e.target.value))} />
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Análise de Retorno</div>
            
            <BigStat label="Lucro diário adicional" value={formatCurrency(dailyProfit)} color="var(--text-primary)" />
            <BigStat label="Lucro mensal adicional" value={formatCurrency(dailyProfit * 22)} color="var(--neon)" />

            {roi ? (
              <>
                <hr className="divider" />
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>Tempo de retorno do investimento</div>
                  <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--neon)', textShadow: '0 0 30px var(--neon-glow)' }}>
                    {roi.monthsToPayback}
                  </div>
                  <div style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 4 }}>meses</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>({roi.daysToPayback} dias)</div>
                </div>
                {roi.monthsToPayback <= 6 && (
                  <div className="alert alert-success" style={{ marginTop: 12, marginBottom: 0 }}>
                    ✅ Excelente! Retorno em menos de 6 meses — <strong>compra recomendada!</strong>
                  </div>
                )}
                {roi.monthsToPayback > 6 && roi.monthsToPayback <= 12 && (
                  <div className="alert alert-warning" style={{ marginTop: 12, marginBottom: 0 }}>
                    ⚠️ Retorno razoável. Considere se a demanda justifica o investimento.
                  </div>
                )}
                {roi.monthsToPayback > 12 && (
                  <div className="alert alert-danger" style={{ marginTop: 12, marginBottom: 0 }}>
                    ❌ Retorno longo (+12 meses). Aguarde ter mais demanda antes de comprar.
                  </div>
                )}
              </>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', marginTop: 20 }}>
                Informe os dados para calcular o retorno.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CompareRow({ label, before, after, highlight, neutral }) {
  return (
    <div className="result-row">
      <span className="result-label">{label}</span>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'line-through' }}>{before}</span>
        <span style={{ fontWeight: highlight ? 700 : 600, color: highlight ? 'var(--neon)' : 'var(--text-primary)' }}>
          {after}
        </span>
      </div>
    </div>
  );
}

function BigStat({ label, value, color, large }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: large ? 32 : 22, fontWeight: 800, color, textShadow: large ? '0 0 20px var(--neon-glow)' : 'none' }}>
        {value}
      </div>
    </div>
  );
}
