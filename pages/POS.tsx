import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, QrCode, Printer, Check, ShoppingBag } from 'lucide-react';
import { StorageService } from '../services/storage';
import { Product, CartItem, Transaction } from '../types';

export const POS: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    const loadedProducts = StorageService.getProducts();
    setProducts(loadedProducts);
    setFilteredProducts(loadedProducts);
  }, []);

  useEffect(() => {
    let result = products;
    if (searchQuery) {
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.barcode.includes(searchQuery)
      );
    }
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }
    setFilteredProducts(result);
  }, [searchQuery, selectedCategory, products]);

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + tax;

  const handleCheckout = (method: 'CASH' | 'CARD' | 'QR') => {
    const transaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      cashierId: 'user-1', // Mock user
      items: [...cart],
      subtotal,
      tax,
      discount: 0,
      total,
      paymentMethod: method
    };

    StorageService.saveTransaction(transaction);
    setLastTransaction(transaction);
    setCart([]);
    setPaymentModalOpen(false);
    
    // Refresh products to show updated stock
    const updatedProducts = StorageService.getProducts();
    setProducts(updatedProducts);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Product Selection Section */}
      <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-gray-100 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by name or barcode..." 
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 bg-gray-50">
          {filteredProducts.map(product => (
            <div 
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md hover:border-indigo-300 transition group flex flex-col justify-between"
            >
              <div>
                <div className="h-32 bg-gray-100 rounded-lg mb-3 flex items-center justify-center text-gray-300 text-xs overflow-hidden">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      "Image"
                    )}
                </div>
                <h4 className="font-semibold text-gray-800 line-clamp-2 leading-tight">{product.name}</h4>
                <p className="text-xs text-gray-500 mt-1">{product.category}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-bold text-indigo-600">${product.price.toFixed(2)}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${product.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                  {product.stock} left
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Section */}
      <div className="w-96 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-lg text-gray-800">Current Order</h3>
          <p className="text-sm text-gray-500">Transaction ID: #{Math.floor(Math.random() * 10000)}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <ShoppingBag size={48} className="mb-2 opacity-20" />
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-400">IMG</div>
                <div className="flex-1">
                  <h5 className="font-medium text-gray-800 text-sm line-clamp-1">{item.name}</h5>
                  <p className="text-xs text-gray-500">${item.price.toFixed(2)} / unit</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-gray-100 rounded"><Minus size={14} /></button>
                  <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-gray-100 rounded"><Plus size={14} /></button>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-800 text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                  <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 ml-auto block">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-gray-50 border-t border-gray-100">
          <div className="space-y-2 mb-6">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-200">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          
          <button 
            disabled={cart.length === 0}
            onClick={() => setPaymentModalOpen(true)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
          >
            <span>Charge ${total.toFixed(2)}</span>
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white w-[500px] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 bg-gray-50">
              <h3 className="text-xl font-bold text-gray-800">Select Payment Method</h3>
              <p className="text-gray-500">Total Due: <span className="font-bold text-indigo-600">${total.toFixed(2)}</span></p>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              <button onClick={() => handleCheckout('CASH')} className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-xl hover:border-green-500 hover:bg-green-50 transition group">
                <Banknote className="mb-3 text-gray-400 group-hover:text-green-600" size={32} />
                <span className="font-semibold text-gray-600 group-hover:text-green-700">Cash</span>
              </button>
              <button onClick={() => handleCheckout('CARD')} className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition group">
                <CreditCard className="mb-3 text-gray-400 group-hover:text-blue-600" size={32} />
                <span className="font-semibold text-gray-600 group-hover:text-blue-700">Card</span>
              </button>
              <button onClick={() => handleCheckout('QR')} className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition group">
                <QrCode className="mb-3 text-gray-400 group-hover:text-purple-600" size={32} />
                <span className="font-semibold text-gray-600 group-hover:text-purple-700">QR Code</span>
              </button>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end">
              <button onClick={() => setPaymentModalOpen(false)} className="px-6 py-2 text-gray-500 font-medium hover:bg-gray-100 rounded-lg">Cancel</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Success Modal / Mock Receipt */}
      {lastTransaction && !paymentModalOpen && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm" onClick={() => setLastTransaction(null)}>
           <div className="bg-white w-96 rounded-2xl shadow-2xl p-8 flex flex-col items-center text-center animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600">
                <Check size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
              <p className="text-gray-500 mb-6">Transaction #{lastTransaction.id}</p>
              
              <div className="w-full border-t border-b border-dashed border-gray-300 py-4 mb-6 space-y-2">
                 <div className="flex justify-between text-sm">
                   <span>Amount Paid</span>
                   <span className="font-bold">${lastTransaction.total.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span>Method</span>
                   <span className="font-medium">{lastTransaction.paymentMethod}</span>
                 </div>
              </div>

              <div className="flex w-full gap-3">
                <button onClick={() => setLastTransaction(null)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200">Close</button>
                <button onClick={() => window.print()} className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 flex items-center justify-center gap-2">
                   <Printer size={18} /> Print
                </button>
              </div>
           </div>
         </div>
      )}

      {/* ShoppingBag icon for missing imports fix */}
      <div className="hidden"><ShoppingBag /></div> 
    </div>
  );
};