import React, { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, AlertTriangle, TrendingUp, RefreshCw, Sparkles } from 'lucide-react';
import { StorageService } from '../services/storage';
import { GeminiService } from '../services/geminiService';
import { Product, Transaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StatCard = ({ title, value, icon, color, subValue }: any) => (
  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 mt-2">{value}</h3>
      {subValue && <p className={`text-xs mt-2 ${subValue.includes('+') ? 'text-green-600' : 'text-red-600'}`}>{subValue}</p>}
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      {icon}
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    setTransactions(StorageService.getTransactions());
    setProducts(StorageService.getProducts());
  }, []);

  const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalOrders = transactions.length;
  const lowStockCount = products.filter(p => p.stock <= p.minStockLevel).length;
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  // Prepare chart data (last 7 days simulation)
  const chartData = transactions.slice(-20).map(t => ({
    name: new Date(t.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
    amount: t.total
  }));

  const handleAiAnalysis = async () => {
    setAnalyzing(true);
    const result = await GeminiService.analyzeBusiness(transactions, products);
    setAiAnalysis(result);
    setAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`$${totalSales.toFixed(2)}`} 
          icon={<DollarSign className="text-green-600" size={24} />} 
          color="bg-green-50"
          subValue="+12.5% from last week"
        />
        <StatCard 
          title="Total Orders" 
          value={totalOrders} 
          icon={<ShoppingBag className="text-blue-600" size={24} />} 
          color="bg-blue-50"
          subValue="+5 new today"
        />
        <StatCard 
          title="Low Stock Items" 
          value={lowStockCount} 
          icon={<AlertTriangle className="text-orange-600" size={24} />} 
          color="bg-orange-50"
          subValue="Action required"
        />
        <StatCard 
          title="Avg. Order Value" 
          value={`$${avgOrderValue.toFixed(2)}`} 
          icon={<TrendingUp className="text-purple-600" size={24} />} 
          color="bg-purple-50"
          subValue="-2% from yesterday"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Sales Activity</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                />
                <Bar dataKey="amount" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insight Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Sparkles className="text-amber-500" size={20} />
              AI Insights
            </h3>
            <button 
              onClick={handleAiAnalysis}
              disabled={analyzing}
              className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded hover:bg-indigo-100 transition disabled:opacity-50"
            >
              {analyzing ? 'Thinking...' : 'Analyze'}
            </button>
          </div>
          
          <div className="flex-1 bg-gray-50 rounded-lg p-4 text-sm text-gray-600 leading-relaxed overflow-y-auto">
            {aiAnalysis ? (
              <div className="prose prose-sm">
                <p className="whitespace-pre-line">{aiAnalysis}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
                <Sparkles size={32} className="mb-2 opacity-50" />
                <p>Click analyze to get AI-powered business insights regarding your sales and inventory.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
