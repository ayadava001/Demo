import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { formatCurrency } from '../../lib/utils';
import { motion } from 'motion/react';
import { ShoppingBag, DollarSign, Clock, Utensils, TrendingUp, ArrowUpRight } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    totalItems: 0
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
    
    const channel = supabase
      .channel('admin-dashboard')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, () => {
        fetchDashboardData();
        playNotificationSound();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchDashboardData = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [ordersRes, menuRes] = await Promise.all([
      supabase.from('orders').select('*').gte('created_at', today.toISOString()),
      supabase.from('products').select('id', { count: 'exact' })
    ]);

    if (ordersRes.data) {
      const orders = ordersRes.data;
      setStats({
        todayOrders: orders.length,
        todayRevenue: orders.reduce((sum, o) => sum + o.total_amount, 0),
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        totalItems: menuRes.count || 0
      });
      setRecentOrders(orders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5));
    }
  };

  const playNotificationSound = () => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  };

  const cards = [
    { name: "Today's Orders", value: stats.todayOrders, icon: ShoppingBag, color: "bg-blue-500" },
    { name: "Today's Revenue", value: formatCurrency(stats.todayRevenue), icon: DollarSign, color: "bg-green-500" },
    { name: "Pending Orders", value: stats.pendingOrders, icon: Clock, color: "bg-amber-500", pulse: stats.pendingOrders > 0 },
    { name: "Menu Items", value: stats.totalItems, icon: Utensils, color: "bg-purple-500" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-serif font-bold text-terracotta">Dashboard Overview</h2>
          <p className="text-terracotta/60">Welcome back, here's what's happening today.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-terracotta/5 text-sm font-bold text-terracotta">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map(card => {
          const Icon = card.icon;
          return (
            <motion.div 
              key={card.name}
              whileHover={{ y: -5 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-terracotta/5 relative overflow-hidden"
            >
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-4", card.color)}>
                <Icon size={24} />
              </div>
              <p className="text-terracotta/40 text-xs font-bold uppercase tracking-widest mb-1">{card.name}</p>
              <h3 className="text-2xl font-serif font-bold text-terracotta">{card.value}</h3>
              
              {card.pulse && (
                <span className="absolute top-4 right-4 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-terracotta/5 overflow-hidden">
          <div className="p-6 border-b border-terracotta/5 flex justify-between items-center">
            <h3 className="text-xl font-serif font-bold text-terracotta">Recent Orders</h3>
            <Link to="/admin/orders" className="text-gold text-sm font-bold flex items-center gap-1 hover:underline">
              View All <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-terracotta/5 text-terracotta/40 text-[10px] font-bold uppercase tracking-widest">
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-terracotta/5">
                {recentOrders.map(order => (
                  <tr key={order.id} className="hover:bg-terracotta/5 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-terracotta">#{order.id.slice(0, 8)}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-terracotta">{order.customer_name}</p>
                      <p className="text-[10px] text-terracotta/40">{order.customer_phone}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-terracotta">{formatCurrency(order.total_amount)}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        order.status === 'pending' ? "bg-amber-100 text-amber-600" :
                        order.status === 'confirmed' ? "bg-blue-100 text-blue-600" :
                        order.status === 'preparing' ? "bg-purple-100 text-purple-600" :
                        order.status === 'ready' ? "bg-green-100 text-green-600" :
                        "bg-gray-100 text-gray-600"
                      )}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-terracotta/60">
                      {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Insights */}
        <div className="bg-terracotta text-white rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <TrendingUp className="text-gold mb-6" size={32} />
            <h3 className="text-2xl font-serif font-bold mb-4">Daily Growth</h3>
            <p className="text-white/60 mb-8">Your revenue is up 12% compared to last Tuesday. Keep up the great work!</p>
            
            <div className="space-y-4">
              <div className="bg-white/10 p-4 rounded-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-1">Top Selling</p>
                <p className="font-bold">Masala Dosa</p>
              </div>
              <div className="bg-white/10 p-4 rounded-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-1">Busiest Hour</p>
                <p className="font-bold">12:30 PM - 1:30 PM</p>
              </div>
            </div>
          </div>
          
          <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-gold/10 rounded-full blur-3xl" />
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
