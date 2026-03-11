// ─── Module 1: Cost Calculator ───────────────────────────────────────────────

export function calcFilamentCost(weightG, pricePerKg) {
  return (weightG / 1000) * pricePerKg;
}

export function calcEnergyCost(printHours, wattsW, kWhPrice) {
  return (wattsW / 1000) * printHours * kWhPrice;
}

export function calcTimeCost(printMinutes, setupMinutes, hourlyRate) {
  const totalHours = (printMinutes + setupMinutes) / 60;
  return totalHours * hourlyRate;
}

export function calcTotalCost(filamentCost, energyCost, timeCost, packagingCost) {
  return filamentCost + energyCost + timeCost + packagingCost;
}

export function calcMarketplaceFee(salePrice, feePct) {
  return (salePrice * feePct) / 100;
}

export function calcNetProfit(salePrice, totalCost, marketplaceFee) {
  return salePrice - totalCost - marketplaceFee;
}

export function calcMarginPct(netProfit, salePrice) {
  if (salePrice <= 0) return 0;
  return (netProfit / salePrice) * 100;
}

export function calcProfitPerHour(netProfit, printMinutes, setupMinutes) {
  const totalHours = (printMinutes + setupMinutes) / 60;
  if (totalHours <= 0) return 0;
  return netProfit / totalHours;
}

export function calcAll(inputs) {
  const {
    printHours = 0,
    printMinutes = 0,
    weightG = 0,
    pricePerKg = 0,
    kWhPrice = 0,
    wattsW = 350,
    packagingCost = 0,
    setupMinutes = 0,
    hourlyRate = 0,
    feePct = 0,
    salePrice = 0,
  } = inputs;

  const totalPrintMinutes = printHours * 60 + parseFloat(printMinutes);
  const totalHoursForCost = totalPrintMinutes / 60;

  const filamentCost = calcFilamentCost(weightG, pricePerKg);
  const energyCost = calcEnergyCost(totalHoursForCost, wattsW, kWhPrice);
  const timeCost = calcTimeCost(totalPrintMinutes, parseFloat(setupMinutes), hourlyRate);
  const totalCost = calcTotalCost(filamentCost, energyCost, timeCost, parseFloat(packagingCost));
  const marketplaceFee = calcMarketplaceFee(parseFloat(salePrice), feePct);
  const netProfit = calcNetProfit(parseFloat(salePrice), totalCost, marketplaceFee);
  const marginPct = calcMarginPct(netProfit, parseFloat(salePrice));
  const totalWorkMinutes = totalPrintMinutes + parseFloat(setupMinutes);
  const profitPerHour = calcProfitPerHour(netProfit, totalPrintMinutes, parseFloat(setupMinutes));

  return {
    filamentCost,
    energyCost,
    timeCost,
    packagingCost: parseFloat(packagingCost),
    totalCost,
    marketplaceFee,
    netProfit,
    marginPct,
    profitPerHour,
    totalHours: totalWorkMinutes / 60,
  };
}

// ─── Module 2: Price Suggestions ─────────────────────────────────────────────

export function suggestPrices(totalCost, feePct) {
  const fee = feePct / 100;
  const margins = [
    { label: 'Mínimo', marginTarget: 0.30, color: 'yellow' },
    { label: 'Recomendado', marginTarget: 0.45, color: 'green' },
    { label: 'Premium', marginTarget: 0.60, color: 'blue' },
  ];

  return margins.map(({ label, marginTarget, color }) => {
    // price = totalCost / (1 - margin - fee)
    const divisor = 1 - marginTarget - fee;
    if (divisor <= 0) return { label, color, price: 0, netProfit: 0, marginPct: 0, profitPerHour: 0 };
    const price = totalCost / divisor;
    const mktFee = (price * fee);
    const netProfit = price - totalCost - mktFee;
    const marginPct = (netProfit / price) * 100;
    return { label, color, price, netProfit, marginPct };
  });
}

// ─── Module 3: Production Capacity ───────────────────────────────────────────

export function calcCapacity({ hoursPerDay, numPrinters, avgPrintMinutes }) {
  if (!avgPrintMinutes || avgPrintMinutes <= 0) return null;
  const minutesPerDay = hoursPerDay * 60 * numPrinters;
  const unitsPerDay = minutesPerDay / avgPrintMinutes;
  const unitsPerMonth = unitsPerDay * 22; // working days
  return {
    unitsPerDay: Math.floor(unitsPerDay * 10) / 10,
    unitsPerMonth: Math.floor(unitsPerMonth),
    simultaneousOrders: Math.floor(unitsPerDay),
  };
}

// ─── Module 5: Scenario Simulator ────────────────────────────────────────────

export function simulatePriceChange(baseInputs, priceChangePct) {
  const newPrice = baseInputs.salePrice * (1 + priceChangePct / 100);
  return calcAll({ ...baseInputs, salePrice: newPrice });
}

export function simulateVolume(baseInputs, unitsPerMonth) {
  const result = calcAll(baseInputs);
  const monthlyRevenue = baseInputs.salePrice * unitsPerMonth;
  const monthlyProfit = result.netProfit * unitsPerMonth;
  const monthlyCost = result.totalCost * unitsPerMonth;
  return { monthlyRevenue, monthlyProfit, monthlyCost, unitsPerMonth };
}

export function calcPrinterROI(printerCost, dailyProfitPerPrinter) {
  if (!dailyProfitPerPrinter || dailyProfitPerPrinter <= 0) return null;
  const daysToPayback = printerCost / dailyProfitPerPrinter;
  return {
    daysToPayback: Math.ceil(daysToPayback),
    monthsToPayback: Math.ceil(daysToPayback / 30),
  };
}

// ─── Module 4: Product Efficiency ────────────────────────────────────────────

export function calcProductEfficiency(product, globalInputs) {
  const inputs = {
    ...globalInputs,
    printHours: Math.floor(product.printMinutes / 60),
    printMinutes: product.printMinutes % 60,
    weightG: product.weightG,
    salePrice: product.salePrice,
  };
  const result = calcAll(inputs);
  return {
    ...result,
    efficiencyScore: result.profitPerHour > 0 ? Math.min(100, (result.profitPerHour / 50) * 100) : 0,
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

export function formatPct(value) {
  return `${(value || 0).toFixed(1)}%`;
}

export function parseNumber(value) {
  if (typeof value === 'number') return value;
  return parseFloat(String(value).replace(',', '.')) || 0;
}
