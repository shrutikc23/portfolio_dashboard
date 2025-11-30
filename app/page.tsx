"use client"
import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Moon, Sun, TrendingUp, TrendingDown, Search, ArrowUpDown } from 'lucide-react';

const holdings_data = [
  { id: 1, company: 'Apple Inc.', ticker: 'AAPL', quantity: 60, avgBuyPrice: 150.25 },
  { id: 2, company: 'Microsoft Corp.', ticker: 'MSFT', quantity: 20, avgBuyPrice: 310.50 },
  { id: 3, company: 'Tesla Inc.', ticker: 'TSLA', quantity: 35, avgBuyPrice: 245.00 },
  { id: 4, company: 'Amazon.com Inc.', ticker: 'AMZN', quantity: 50, avgBuyPrice: 145.75 },
  { id: 5, company: 'Alphabet Inc.', ticker: 'GOOGL', quantity: 40, avgBuyPrice: 135.20 },
];

const generateHistoricalData = () => {
  const data = [];
  const baseValue = 45000;
  for (let i = 7; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const variance = (Math.random() - 0.48) * 2000;
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: baseValue + variance + (10 - i) * 200
    });
  }
  return data;
};

const PortfolioDashboard: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>({
    AAPL: 185.50,
    MSFT: 378.25,
    TSLA: 248.30,
    AMZN: 152.40,
    GOOGL: 141.75,
  });
  const [priceChanges, setPriceChanges] = useState<Record<string, number>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [tickerStripData, setTickerStripData] = useState<Array<{ ticker: string; price: number; change: number }>>([]);
  const [wsConnected, setWsConnected] = useState(false);

  const historicalData = useMemo(() => generateHistoricalData(), []);

  useEffect(() => {
    const tickers = Object.keys(currentPrices);
    setTickerStripData(tickers.map(ticker => ({
      ticker,
      price: currentPrices[ticker],
      change: (Math.random() - 0.5) * 3
    })));

    setTimeout(() => setWsConnected(true), 1000);

    const priceInterval = setInterval(() => {
      setCurrentPrices(prev => {
        const updated = { ...prev };
        const changes: Record<string, number> = {};
        
        tickers.forEach(ticker => {
          const volatility = ticker === 'TSLA' ? 0.003 : 0.001;
          const change = (Math.random() - 0.5) * volatility;
          updated[ticker] = prev[ticker] * (1 + change);
          changes[ticker] = change * 100;
        });
        
        setPriceChanges(changes);
        setTickerStripData(tickers.map(ticker => ({
          ticker,
          price: updated[ticker],
          change: changes[ticker]
        })));
        
        return updated;
      });
    }, 2000);

    return () => clearInterval(priceInterval);
  }, []);

  const portfolioMetrics = useMemo(() => {
    let totalInvested = 0;
    let currentValue = 0;

    holdings_data.forEach(holding => {
      totalInvested += holding.quantity * holding.avgBuyPrice;
      currentValue += holding.quantity * (currentPrices[holding.ticker] || holding.avgBuyPrice);
    });

    const totalPL = currentValue - totalInvested;
    const totalPLPercent = (totalPL / totalInvested) * 100;

    return { totalInvested, currentValue, totalPL, totalPLPercent };
  }, [currentPrices]);

  const processedHoldings = useMemo(() => {
    const filtered = holdings_data.filter(holding =>
      holding.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      holding.ticker.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig) {
      filtered.sort((a, b) => {
        let aValue: any = a[sortConfig.key as keyof typeof a];
        let bValue: any = b[sortConfig.key as keyof typeof b];

        if (sortConfig.key === 'currentPrice') {
          aValue = currentPrices[a.ticker];
          bValue = currentPrices[b.ticker];
        } else if (sortConfig.key === 'pl') {
          aValue = (currentPrices[a.ticker] - a.avgBuyPrice) * a.quantity;
          bValue = (currentPrices[b.ticker] - b.avgBuyPrice) * b.quantity;
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return filtered;
  }, [searchTerm, sortConfig, currentPrices]);

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev?.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const isDark = theme === 'dark';
  const bgPrimary = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const bgSecondary = isDark ? 'bg-gray-800' : 'bg-white';
  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';

  return (
    <div className={`min-h-screen ${bgPrimary} ${textPrimary} transition-colors duration-200`}>
      <header className={`${bgSecondary} border-b ${borderColor} sticky top-0 z-50`}>
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-400 to-purple-600 bg-clip-text text-transparent">
                Mindorigin Portfolio
              </h1>
              <p className={`text-sm ${textSecondary}`}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className={`p-2 rounded-lg ${isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
          </div>       
          <div className="overflow-hidden relative">
            <div className="flex animate-[scroll_20s_linear_infinite] hover:pause">
              {[...tickerStripData, ...tickerStripData].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 px-4 whitespace-nowrap">
                  <span className="font-semibold">{item.ticker}</span>
                  <span className={textSecondary}>${item.price.toFixed(2)}</span>
                  <span className={`text-sm ${item.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className={`${bgSecondary} rounded-xl p-6 border ${borderColor}`}>
            <p className={`text-sm ${textSecondary} mb-1`}>Total Invested</p>
            <p className="text-2xl font-bold">${portfolioMetrics.totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          
          <div className={`${bgSecondary} rounded-xl p-6 border ${borderColor}`}>
            <p className={`text-sm ${textSecondary} mb-1`}>Current Value</p>
            <p className="text-2xl font-bold">${portfolioMetrics.currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          
          <div className={`${bgSecondary} rounded-xl p-6 border ${borderColor}`}>
            <p className={`text-sm ${textSecondary} mb-1`}>Total P/L</p>
            <div className="flex items-center gap-2">
              <p className={`text-2xl font-bold ${portfolioMetrics.totalPL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {portfolioMetrics.totalPL >= 0 ? '+' : ''}${Math.abs(portfolioMetrics.totalPL).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              {portfolioMetrics.totalPL >= 0 ? <TrendingUp className="w-5 h-5 text-green-500" /> : <TrendingDown className="w-5 h-5 text-red-500" />}
            </div>
            <p className={`text-sm ${portfolioMetrics.totalPL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {portfolioMetrics.totalPL >= 0 ? '+' : ''}{portfolioMetrics.totalPLPercent.toFixed(2)}%
            </p>
          </div>
          
          <div className={`${bgSecondary} rounded-xl p-6 border ${borderColor}`}>
            <p className={`text-sm ${textSecondary} mb-1`}>Today's Change</p>
            <p className="text-2xl font-bold text-green-500">+$342.50</p>
            <p className="text-sm text-green-500">+0.72%</p>
          </div>
        </div>
        <div className={`${bgSecondary} rounded-xl p-6 border ${borderColor} mb-6`}>
          <h2 className="text-xl font-bold mb-4">Portfolio Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={historicalData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
              <XAxis dataKey="date" stroke={isDark ? '#9ca3af' : '#6b7280'} />
              <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '8px'
                }}
              />
              <Area type="monotone" dataKey="value" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className={`${bgSecondary} rounded-xl p-6 border ${borderColor}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Holdings</h2>
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${textSecondary}`} />
              <input
                type="text"
                placeholder="Search holdings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`pl-10 pr-4 py-2 rounded-lg border ${borderColor} ${isDark ? 'bg-gray-700' : 'bg-gray-50'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${borderColor}`}>
                  <th className={`text-left py-3 px-4 ${textSecondary} font-semibold text-sm`}>
                    <button onClick={() => handleSort('company')} className="flex items-center gap-1 hover:text-purple-500">
                      Company <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className={`text-left py-3 px-4 ${textSecondary} font-semibold text-sm`}>
                    <button onClick={() => handleSort('ticker')} className="flex items-center gap-1 hover:text-purple-500">
                      Ticker <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className={`text-right py-3 px-4 ${textSecondary} font-semibold text-sm`}>
                    <button onClick={() => handleSort('quantity')} className="flex items-center gap-1 hover:text-purple-500 ml-auto">
                      Quantity <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className={`text-right py-3 px-4 ${textSecondary} font-semibold text-sm`}>Avg Buy Price</th>
                  <th className={`text-right py-3 px-4 ${textSecondary} font-semibold text-sm`}>
                    <button onClick={() => handleSort('currentPrice')} className="flex items-center gap-1 hover:text-purple-500 ml-auto">
                      Current Price <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className={`text-right py-3 px-4 ${textSecondary} font-semibold text-sm`}>
                    <button onClick={() => handleSort('pl')} className="flex items-center gap-1 hover:text-purple-500 ml-auto">
                      P/L <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {processedHoldings.map((holding) => {
                  const currentPrice = currentPrices[holding.ticker];
                  const pl = (currentPrice - holding.avgBuyPrice) * holding.quantity;
                  const plPercent = ((currentPrice - holding.avgBuyPrice) / holding.avgBuyPrice) * 100;
                  const priceChange = priceChanges[holding.ticker] || 0;

                  return (
                    <tr key={holding.id} className={`border-b ${borderColor} hover:${isDark ? 'bg-gray-700' : 'bg-gray-50'} transition-colors`}>
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-semibold">{holding.company}</p>
                          <p className={`text-xs ${textSecondary}`}>{holding.sector}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono font-semibold">{holding.ticker}</td>
                      <td className="py-4 px-4 text-right">{holding.quantity}</td>
                      <td className="py-4 px-4 text-right">${holding.avgBuyPrice.toFixed(2)}</td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className="font-semibold">${currentPrice.toFixed(2)}</span>
                          <span className={`text-xs ${priceChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {priceChange >= 0 ? '▲' : '▼'} {Math.abs(priceChange).toFixed(2)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className={`font-semibold ${pl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {pl >= 0 ? '+' : ''}${Math.abs(pl).toFixed(2)}
                          </span>
                          <span className={`text-xs ${pl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {pl >= 0 ? '+' : ''}{plPercent.toFixed(2)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <style jsx>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-\[scroll_12s_linear_infinite\] {
          animation: scroll 20s linear infinite;
        }
        .hover\:pause:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default PortfolioDashboard;