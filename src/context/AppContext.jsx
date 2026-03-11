import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

const DEFAULT_SETTINGS = {
  kWhPrice: 0.80,
  pricePerKg: 100,
  wattsW: 350,
  setupMinutes: 15,
  hourlyRate: 20,
  feePct: 12,
  printerModel: 'Bambu Lab A1',
  hoursPerDay: 8,
  numPrinters: 1,
};

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('printcalc_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch { return DEFAULT_SETTINGS; }
  });

  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('printcalc_products');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('printcalc_orders');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [calcInputs, setCalcInputs] = useState({
    printHours: 2,
    printMinutes: 0,
    weightG: 50,
    packagingCost: 2,
    salePrice: 0,
  });

  useEffect(() => {
    localStorage.setItem('printcalc_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('printcalc_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('printcalc_orders', JSON.stringify(orders));
  }, [orders]);

  // Products CRUD
  const addProduct = (product) => {
    const newProduct = { ...product, id: Date.now().toString(), createdAt: new Date().toISOString() };
    setProducts(prev => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id, updates) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // Orders CRUD
  const addOrder = (order) => {
    const newOrder = {
      ...order,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      status: order.status || 'aguardando',
    };
    setOrders(prev => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrder = (id, updates) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  };

  const deleteOrder = (id) => {
    setOrders(prev => prev.filter(o => o.id !== id));
  };

  // Dashboard stats
  const getMonthStats = () => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthOrders = orders.filter(o => o.createdAt?.startsWith(thisMonth));
    const sentOrders = monthOrders.filter(o => o.status === 'enviado');
    const revenue = sentOrders.reduce((sum, o) => sum + (o.totalValue || 0), 0);
    const profit = sentOrders.reduce((sum, o) => sum + (o.netProfit || 0), 0);
    const units = sentOrders.reduce((sum, o) => sum + (o.quantity || 0), 0);
    const openOrders = orders.filter(o => ['aguardando', 'imprimindo'].includes(o.status)).length;
    return { revenue, profit, units, openOrders };
  };

  return (
    <AppContext.Provider value={{
      settings, setSettings,
      products, addProduct, updateProduct, deleteProduct,
      orders, addOrder, updateOrder, deleteOrder,
      calcInputs, setCalcInputs,
      getMonthStats,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
