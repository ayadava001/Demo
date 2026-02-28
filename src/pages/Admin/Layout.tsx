import React from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  UtensilsCrossed, 
  Layers, 
  Users, 
  BarChart3, 
  LogOut,
  Bell,
  Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import AdminDashboard from './Dashboard';
import AdminOrders from './Orders';
import AdminMenu from './Menu';
import AdminCategories from './Categories';
import AdminCustomers from './Customers';
import AdminAnalytics from './Analytics';

export default function AdminLayout() {
  const { profile, signOut, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && (!profile || profile.role !== 'admin')) {
      navigate('/');
    }
  }, [loading, profile, navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-terracotta"></div></div>;

  if (!profile || profile.role !== 'admin') {
    return null;
  }

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { name: 'Orders', icon: ShoppingBag, path: '/admin/orders' },
    { name: 'Menu Items', icon: UtensilsCrossed, path: '/admin/menu' },
    { name: 'Categories', icon: Layers, path: '/admin/categories' },
    { name: 'Customers', icon: Users, path: '/admin/customers' },
    { name: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
  ];

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Sidebar */}
      <aside className="w-64 terracotta-gradient text-white fixed h-full left-0 top-0 z-50 flex flex-col">
        <div className="p-8">
          <h1 className="text-2xl font-serif font-bold text-gold">Ayadava Admin</h1>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  isActive ? "bg-white/10 text-gold shadow-lg" : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/10">
          <button 
            onClick={signOut}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-white/60 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 min-h-screen flex flex-col">
        {/* Top Bar */}
        <header className="h-20 bg-white border-b border-terracotta/5 px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4 bg-terracotta/5 px-4 py-2 rounded-full w-96">
            <Search size={18} className="text-terracotta/40" />
            <input 
              type="text" 
              placeholder="Search anything..." 
              className="bg-transparent border-none outline-none text-sm w-full"
            />
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 text-terracotta/60 hover:text-gold transition-colors">
              <Bell size={22} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            
            <div className="flex items-center gap-3 pl-6 border-l border-terracotta/10">
              <div className="text-right">
                <p className="text-sm font-bold text-terracotta">{profile.name}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gold">Administrator</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold">
                {profile.name[0]}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          <Routes>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/orders" element={<AdminOrders />} />
            <Route path="/menu" element={<AdminMenu />} />
            <Route path="/categories" element={<AdminCategories />} />
            <Route path="/customers" element={<AdminCustomers />} />
            <Route path="/analytics" element={<AdminAnalytics />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
