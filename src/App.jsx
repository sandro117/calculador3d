import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Calculator from './pages/Calculator';
import Capacity from './pages/Capacity';
import Products from './pages/Products';
import Simulator from './pages/Simulator';
import Queue from './pages/Queue';
import Settings from './pages/Settings';
import './index.css';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/calculadora" element={<Calculator />} />
            <Route path="/capacidade" element={<Capacity />} />
            <Route path="/produtos" element={<Products />} />
            <Route path="/simulador" element={<Simulator />} />
            <Route path="/fila" element={<Queue />} />
            <Route path="/configuracoes" element={<Settings />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
