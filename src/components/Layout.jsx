import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calculator, Gauge, Package,
  TrendingUp, ClipboardList, Settings, Printer, Menu, X
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/calculadora', icon: Calculator, label: 'Calculadora' },
  { to: '/capacidade', icon: Gauge, label: 'Capacidade' },
  { to: '/produtos', icon: Package, label: 'Catálogo' },
  { to: '/simulador', icon: TrendingUp, label: 'Simulador' },
  { to: '/fila', icon: ClipboardList, label: 'Fila de Produção' },
  { to: '/configuracoes', icon: Settings, label: 'Configurações' },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentPage = navItems.find(item => 
    item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
  );

  return (
    <div className="app-layout">
      {/* Overlay for mobile */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Printer size={18} color="#000" />
          </div>
          <div className="sidebar-logo-text">
            Print<span>Calc</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Menu</div>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} className="nav-icon" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="text-xs text-secondary" style={{ padding: '4px 8px' }}>
            PrintCalc v1.0 · Plano Pro
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        {/* Mobile Header */}
        <div className="mobile-header">
          <button
            className="btn btn-icon"
            onClick={() => setSidebarOpen(true)}
            style={{ border: 'none' }}
          >
            <Menu size={20} />
          </button>
          <div className="sidebar-logo-text">
            Print<span style={{ color: 'var(--neon)' }}>Calc</span>
          </div>
          <div style={{ width: 36 }} />
        </div>

        {children}
      </div>
    </div>
  );
}
