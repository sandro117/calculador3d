import React from 'react';
import { useApp } from '../context/AppContext';
import { calcAll, formatCurrency, formatPct } from '../utils/calculations';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, DollarSign, Package, ClipboardList, AlertTriangle } from 'lucide-react';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#6b7280'];

function StatCard({ icon: Icon, title, value, subtitle, color, neon }) {
  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', top: -10, right: -10,
        width: 60, height: 60, borderRadius: '50%',
        background: color ? `${color}15` : 'var(--neon-glow)',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <Icon size={24} color={color || 'var(--neon)'} />
      </div>
      <div className="card-title">{title}</div>
      <div className={`card-value ${neon ? 'neon' : ''}`} style={{ color: color }}>
        {value}
      </div>
      {subtitle && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{subtitle}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const { products, orders, settings, getMonthStats } = useApp();
  const stats = getMonthStats();

  const globalInputs = {
    kWhPrice: settings.kWhPrice, pricePerKg: settings.pricePerKg,
    wattsW: settings.wattsW, setupMinutes: settings.setupMinutes,
    hourlyRate: settings.hourlyRate, feePct: settings.feePct, packagingCost: 2,
  };

  // Product chart data
  const productData = products.slice(0, 6).map(p => {
    const r = calcAll({
      ...globalInputs,
      printHours: Math.floor(p.printMinutes / 60),
      printMinutes: p.printMinutes % 60,
      weightG: p.weightG, salePrice: p.salePrice,
    });
    return {
      name: p.name.length > 12 ? p.name.slice(0, 12) + '…' : p.name,
      lucro: Math.max(0, parseFloat(r.netProfit.toFixed(2))),
      margem: Math.max(0, parseFloat(r.marginPct.toFixed(1))),
    };
  });

  // Queue status pie
  const statusCounts = [
    { name: 'Aguardando', value: orders.filter(o => o.status === 'aguardando').length },
    { name: 'Imprimindo', value: orders.filter(o => o.status === 'imprimindo').length },
    { name: 'Pronto', value: orders.filter(o => o.status === 'pronto').length },
    { name: 'Enviado', value: orders.filter(o => o.status === 'enviado').length },
  ].filter(s => s.value > 0);

  // Late orders
  const lateOrders = orders.filter(o =>
    ['aguardando', 'imprimindo'].includes(o.status) &&
    o.deadline && new Date(o.deadline + 'T23:59:59') < new Date()
  );

  // Top products by efficiency
  const topProducts = products
    .map(p => {
      const r = calcAll({
        ...globalInputs,
        printHours: Math.floor(p.printMinutes / 60),
        printMinutes: p.printMinutes % 60,
        weightG: p.weightG, salePrice: p.salePrice,
      });
      return { ...p, ...r };
    })
    .filter(p => p.profitPerHour > 0)
    .sort((a, b) => b.profitPerHour - a.profitPerHour)
    .slice(0, 3);

  const hasData = products.length > 0 || orders.length > 0;

  return (
    <div className="page-wrapper fade-in">
      <div className="page-header">
        <h1 className="page-title">🏠 Dashboard</h1>
        <p className="page-subtitle">Visão geral do seu negócio de impressão 3D</p>
      </div>

      {/* KPI Cards */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <StatCard icon={DollarSign} title="Receita do mês" value={formatCurrency(stats.revenue)} neon />
        <StatCard icon={TrendingUp} title="Lucro líquido" value={formatCurrency(stats.profit)} neon />
        <StatCard icon={Package} title="Peças enviadas" value={stats.units} subtitle="este mês" />
        <StatCard icon={ClipboardList} title="Pedidos em aberto" value={stats.openOrders}
          color={stats.openOrders > 10 ? 'var(--warning)' : undefined} />
      </div>

      {lateOrders.length > 0 && (
        <div className="alert alert-danger" style={{ marginBottom: 24 }}>
          <AlertTriangle size={16} />
          <div>
            <strong>⚠️ {lateOrders.length} pedido{lateOrders.length > 1 ? 's atrasados' : ' atrasado'}!</strong>
            <br />
            {lateOrders.map(o => o.productName).join(', ')} — verifique a <a href="/fila" style={{ color: 'var(--danger)' }}>fila de produção</a>.
          </div>
        </div>
      )}

      {!hasData ? (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🖨</div>
          <h2 style={{ marginBottom: 8 }}>Bem-vindo ao PrintCalc!</h2>
          <p className="text-secondary" style={{ marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
            Comece cadastrando seus produtos ou calculando o custo de uma peça para ver seus dados aqui.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a className="btn btn-primary" href="/calculadora">💰 Abrir Calculadora</a>
            <a className="btn btn-secondary" href="/produtos">📦 Cadastrar Produto</a>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24 }}>
          {/* Product Profit Chart */}
          {productData.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>💰 Lucro por Produto</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={productData} margin={{ top: 0, right: 0, bottom: 0, left: -10 }}>
                  <XAxis dataKey="name" tick={{ fill: '#86a886', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#86a886', fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={v => `R$${v}`} />
                  <Tooltip
                    contentStyle={{ background: '#111a11', border: '1px solid #1e2e1e', borderRadius: 8, color: '#f0fdf0' }}
                    formatter={(v) => [formatCurrency(v), 'Lucro']}
                  />
                  <Bar dataKey="lucro" fill="#22c55e" radius={[4, 4, 0, 0]}
                    label={{ fill: '#4ade80', fontSize: 10, position: 'top' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Queue Status Pie */}
          {statusCounts.length > 0 ? (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16 }}>📦 Status dos Pedidos</div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusCounts} cx="50%" cy="50%" outerRadius={75} dataKey="value"
                    label={({ name, value }) => `${value}`}>
                    {statusCounts.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend iconType="circle" formatter={(v) => (
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{v}</span>
                  )} />
                  <Tooltip contentStyle={{ background: '#111a11', border: '1px solid #1e2e1e', borderRadius: 8, color: '#f0fdf0' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 250 }}>
              <div style={{ textAlign: 'center' }}>
                <ClipboardList size={36} color="var(--text-muted)" style={{ marginBottom: 12 }} />
                <p className="text-secondary text-sm">Nenhum pedido registrado</p>
              </div>
            </div>
          )}

          {/* Top products efficiency */}
          {topProducts.length > 0 && (
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="card-title" style={{ marginBottom: 16 }}>⭐ Produtos Mais Rentáveis (Lucro/hora)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                {topProducts.map((p, i) => (
                  <div key={p.id} style={{
                    background: 'var(--bg-input)', borderRadius: 10,
                    padding: '14px 16px', border: '1px solid var(--border)',
                    borderColor: i === 0 ? 'var(--border-accent)' : 'var(--border)',
                  }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                      #{i + 1} {i === 0 ? '👑' : ''}
                    </div>
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>{p.name}</div>
                    <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                      <div>
                        <div style={{ color: 'var(--text-muted)' }}>Lucro/hora</div>
                        <div style={{ color: 'var(--neon)', fontWeight: 700 }}>{formatCurrency(p.profitPerHour)}/h</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)' }}>Margem</div>
                        <div style={{ fontWeight: 600 }}>{formatPct(p.marginPct)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
