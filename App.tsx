import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Inventory } from './pages/Inventory';
import { CustomerShop } from './pages/CustomerShop';
import { StorageService } from './services/storage';
import { User } from './types';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null);
  
  // Login Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = StorageService.getUsers();
    const foundUser = users.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
      setUser(foundUser);
      setCurrentView(foundUser.role === 'admin' ? 'dashboard' : 'shop');
      setError('');
    } else {
      setError('Invalid credentials');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const users = StorageService.getUsers();
    if (users.find(u => u.email === email)) {
      setError('Email already exists');
      return;
    }
    
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      password,
      role: 'customer'
    };
    
    StorageService.saveUser(newUser);
    setUser(newUser);
    setCurrentView('shop');
    setError('');
  };

  if (!user) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">ModernGrocer</h1>
            <p className="text-gray-500">{isRegistering ? 'Create Customer Account' : 'System Login'}</p>
          </div>
          
          {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm text-center">{error}</div>}
          
          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-6">
            {isRegistering && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full border-gray-300 rounded-lg shadow-sm border p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                required
                className="w-full border-gray-300 rounded-lg shadow-sm border p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
                placeholder="user@example.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input 
                type="password" 
                required
                className="w-full border-gray-300 rounded-lg shadow-sm border p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
                placeholder="••••••" 
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
              {isRegistering ? 'Sign Up' : 'Sign In'}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <button 
              onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
            >
              {isRegistering ? 'Already have an account? Sign In' : 'New Customer? Create Account'}
            </button>
          </div>
          
          {!isRegistering && (
            <div className="mt-8 pt-6 border-t border-gray-100 text-xs text-gray-400 text-center">
              <p>Demo Credentials:</p>
              <p>Admin: admin@grocer.com / admin</p>
              <p>Customer: alice@gmail.com / 123</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (user.role === 'admin') {
      switch (currentView) {
        case 'dashboard': return <Dashboard />;
        case 'pos': return <POS />;
        case 'inventory': return <Inventory />;
        case 'reports': return <div className="p-10 text-center text-gray-500">Reports Module (Charts included in Dashboard for this demo)</div>;
        case 'settings': return <div className="p-10 text-center text-gray-500">Settings Module</div>;
        default: return <Dashboard />;
      }
    } else {
      switch (currentView) {
        case 'shop': return <CustomerShop user={user} />;
        case 'my-orders': return <div className="p-10 text-center text-gray-500">My Orders History (Coming Soon)</div>;
        default: return <CustomerShop user={user} />;
      }
    }
  };

  return (
    <Layout 
      currentView={currentView} 
      onChangeView={setCurrentView}
      onLogout={() => setUser(null)}
      userName={user.name}
      userRole={user.role}
    >
      {renderContent()}
    </Layout>
  );
}

export default App;
