import React, { useState } from 'react';
import { LayoutDashboard, ClipboardList, PlusCircle, LogOut, Settings, Menu, X } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  onNavigate: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activePage, onNavigate }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Ordens de Serviço', icon: ClipboardList },
    { id: 'new-order', label: 'Nova OS', icon: PlusCircle },
  ];

  const handleNavigate = (pageId: string) => {
    onNavigate(pageId);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 no-print">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 text-white flex items-center justify-between px-4 z-50 shadow-md">
        <div className="flex items-center gap-2">
           <span className="text-lg font-bold text-blue-400">IPhone Help</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-slate-300 hover:text-white focus:outline-none"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-slate-900 text-white flex flex-col shadow-xl z-50 transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static md:h-screen md:sticky md:top-0
      `}>
        <div className="p-6 border-b border-slate-800 hidden md:block">
          <h1 className="text-2xl font-bold tracking-tight text-blue-400">IPhone Help</h1>
          <p className="text-xs text-slate-400 mt-1">Gestão de Assistência</p>
        </div>

        {/* Mobile Menu Header (inside sidebar) */}
        <div className="p-4 border-b border-slate-800 md:hidden flex justify-between items-center">
           <span className="font-bold text-blue-400">Menu</span>
           <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400">
             <X size={20} />
           </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
           <button 
             onClick={() => handleNavigate('settings')}
             className={`w-full flex items-center space-x-3 px-4 py-2 transition-colors ${
               activePage === 'settings' ? 'text-blue-400' : 'text-slate-400 hover:text-white'
             }`}
           >
            <Settings size={18} />
            <span className="text-sm">Configurações</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-2 text-red-400 hover:text-red-300 transition-colors">
            <LogOut size={18} />
            <span className="text-sm">Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full mt-16 md:mt-0">
        {children}
      </main>
    </div>
  );
};

export default Layout;