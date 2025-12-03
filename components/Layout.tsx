import React from 'react';
import { LayoutGrid, ShoppingCart, Package, BarChart3, Users, Settings, LogOut, ShoppingBag } from 'lucide-react';
import { Role } from '../types';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
      active ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onChangeView: (view: string) => void;
  onLogout: () => void;
  userName: string;
  userRole: Role;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onChangeView, onLogout, userName, userRole }) => {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 flex flex-col shadow-xl z-20">
        <div className="h-16 flex items-center justify-center border-b border-gray-800">
          <h1 className="text-xl font-bold text-white tracking-wider">Modern<span className="text-indigo-500">POS</span></h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {userRole === 'admin' ? (
            <>
              <SidebarItem 
                icon={<LayoutGrid size={20} />} 
                label="Dashboard" 
                active={currentView === 'dashboard'} 
                onClick={() => onChangeView('dashboard')} 
              />
              <SidebarItem 
                icon={<ShoppingCart size={20} />} 
                label="POS Terminal" 
                active={currentView === 'pos'} 
                onClick={() => onChangeView('pos')} 
              />
              <SidebarItem 
                icon={<Package size={20} />} 
                label="Inventory" 
                active={currentView === 'inventory'} 
                onClick={() => onChangeView('inventory')} 
              />
              <SidebarItem 
                icon={<BarChart3 size={20} />} 
                label="Reports" 
                active={currentView === 'reports'} 
                onClick={() => onChangeView('reports')} 
              />
              <SidebarItem 
                icon={<Settings size={20} />} 
                label="Settings" 
                active={currentView === 'settings'} 
                onClick={() => onChangeView('settings')} 
              />
            </>
          ) : (
            <>
              <SidebarItem 
                icon={<ShoppingBag size={20} />} 
                label="Shop" 
                active={currentView === 'shop'} 
                onClick={() => onChangeView('shop')} 
              />
              <SidebarItem 
                icon={<Package size={20} />} 
                label="My Orders" 
                active={currentView === 'my-orders'} 
                onClick={() => onChangeView('my-orders')} 
              />
            </>
          )}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center space-x-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
              {userName.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{userName}</p>
              <p className="text-xs text-gray-500 capitalize">{userRole}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8 z-10">
          <h2 className="text-2xl font-semibold text-gray-800 capitalize">
            {currentView === 'pos' ? 'Point of Sale' : currentView.replace('-', ' ')}
          </h2>
          <div className="text-sm text-gray-500">
             {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </header>
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
};
