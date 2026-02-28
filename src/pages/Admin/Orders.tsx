import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, type Order } from '../../services/supabase';
import { formatCurrency } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, CheckCircle2, Utensils, Package, Truck, XCircle, MoreVertical, Eye, Printer, LayoutGrid, List } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { id: 'pending', label: 'Pending', color: 'bg-amber-100 text-amber-600', icon: Clock, border: 'border-amber-200' },
  { id: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-600', icon: CheckCircle2, border: 'border-blue-200' },
  { id: 'preparing', label: 'Preparing', color: 'bg-purple-100 text-purple-600', icon: Utensils, border: 'border-purple-200' },
  { id: 'ready', label: 'Ready', color: 'bg-green-100 text-green-600', icon: Package, border: 'border-green-200' },
  { id: 'delivered', label: 'Delivered', color: 'bg-gray-100 text-gray-600', icon: Truck, border: 'border-gray-200' },
  { id: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-600', icon: XCircle, border: 'border-red-200' },
];

const KANBAN_COLUMNS = [
  { id: 'pending', label: 'Pending', status: 'pending' },
  { id: 'confirmed', label: 'Confirmed', status: 'confirmed' },
  { id: 'preparing', label: 'Preparing', status: 'preparing' },
  { id: 'ready', label: 'Ready / Delivered', status: ['ready', 'delivered'] },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('kanban');

  useEffect(() => {
    fetchOrders();

    const channel = supabase
      .channel('admin-orders-page')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;
      toast.success(`Order status updated to ${status}`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const handleDragStart = (e: React.DragEvent, orderId: string) => {
    e.dataTransfer.setData('orderId', orderId);
  };

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    const orderId = e.dataTransfer.getData('orderId');
    updateStatus(orderId, status);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-terracotta">Orders Management</h2>
          <p className="text-terracotta/60">Monitor and manage all customer orders in real-time.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white p-1 rounded-xl border border-terracotta/5 flex">
            <button 
              onClick={() => setViewMode('kanban')}
              className={cn(
                "p-2 rounded-lg transition-all",
                viewMode === 'kanban' ? "bg-terracotta text-white shadow-sm" : "text-terracotta/40 hover:text-terracotta"
              )}
            >
              <LayoutGrid size={20} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={cn(
                "p-2 rounded-lg transition-all",
                viewMode === 'list' ? "bg-terracotta text-white shadow-sm" : "text-terracotta/40 hover:text-terracotta"
              )}
            >
              <List size={20} />
            </button>
          </div>
          <button className="bg-gold text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-gold/90 transition-all shadow-md">
            <Printer size={18} /> Export CSV
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <>
          {/* Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button 
              onClick={() => setFilter('all')}
              className={cn(
                "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all",
                filter === 'all' ? "bg-terracotta text-white" : "bg-white text-terracotta/60 border border-terracotta/5 hover:border-gold"
              )}
            >
              All Orders
            </button>
            {STATUS_OPTIONS.map(status => (
              <button 
                key={status.id}
                onClick={() => setFilter(status.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all",
                  filter === status.id ? "bg-terracotta text-white" : "bg-white text-terracotta/60 border border-terracotta/5 hover:border-gold"
                )}
              >
                {status.label}
              </button>
            ))}
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-terracotta/5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-terracotta/5 text-terracotta/40 text-[10px] font-bold uppercase tracking-widest">
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Details</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-terracotta/5">
                  <AnimatePresence mode='popLayout'>
                    {filteredOrders.map(order => (
                      <motion.tr 
                        key={order.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="hover:bg-terracotta/5 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <p className="font-mono text-xs text-terracotta">#{order.id.slice(0, 8)}</p>
                          <p className="text-[10px] text-terracotta/40 mt-1">
                            {new Date(order.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-terracotta">{order.customer_name}</p>
                          <p className="text-[10px] text-terracotta/40">{order.customer_phone}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                              order.order_type === 'dine-in' ? "bg-blue-50 text-blue-600" : "bg-orange-50 text-orange-600"
                            )}>
                              {order.order_type}
                            </span>
                            {order.table_number && (
                              <span className="text-[10px] font-bold text-terracotta/60">Table {order.table_number}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-terracotta">{formatCurrency(order.total_amount)}</td>
                        <td className="px-6 py-4">
                          <select 
                            value={order.status}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider outline-none border-none cursor-pointer",
                              STATUS_OPTIONS.find(s => s.id === order.status)?.color
                            )}
                          >
                            {STATUS_OPTIONS.map(opt => (
                              <option key={opt.id} value={opt.id} className="bg-white text-terracotta">{opt.label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Link 
                              to={`/order-status/${order.id}`}
                              className="p-2 text-terracotta/40 hover:text-gold transition-colors"
                            >
                              <Eye size={18} />
                            </Link>
                            <button className="p-2 text-terracotta/40 hover:text-gold transition-colors">
                              <MoreVertical size={18} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
            
            {filteredOrders.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-terracotta/40 font-medium">No orders found matching your criteria.</p>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Kanban Board */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 h-[calc(100vh-250px)]">
          {KANBAN_COLUMNS.map(column => {
            const columnOrders = orders.filter(o => 
              Array.isArray(column.status) ? column.status.includes(o.status) : o.status === column.status
            );
            
            return (
              <div 
                key={column.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, Array.isArray(column.status) ? column.status[0] : column.status)}
                className="flex flex-col bg-terracotta/5 rounded-3xl p-4 border border-terracotta/5"
              >
                <div className="flex items-center justify-between mb-4 px-2">
                  <h3 className="font-serif font-bold text-terracotta">{column.label}</h3>
                  <span className="bg-white text-terracotta/40 text-[10px] font-bold px-2 py-0.5 rounded-full border border-terracotta/5">
                    {columnOrders.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
                  <AnimatePresence mode='popLayout'>
                    {columnOrders.map(order => (
                      <motion.div
                        key={order.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        draggable
                        onDragStart={(e) => handleDragStart(e, order.id)}
                        className="bg-white p-4 rounded-2xl shadow-sm border border-terracotta/5 cursor-grab active:cursor-grabbing hover:shadow-md transition-all"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-mono text-[10px] text-terracotta/40">#{order.id.slice(0, 8)}</span>
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[8px] font-bold uppercase",
                            order.order_type === 'dine-in' ? "bg-blue-50 text-blue-600" : "bg-orange-50 text-orange-600"
                          )}>
                            {order.order_type}
                          </span>
                        </div>
                        <p className="font-bold text-terracotta text-sm mb-1">{order.customer_name}</p>
                        <p className="text-[10px] text-terracotta/60 mb-3">{formatCurrency(order.total_amount)}</p>
                        
                        <div className="flex justify-between items-center pt-3 border-t border-terracotta/5">
                          <span className="text-[10px] text-terracotta/40">
                            {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <Link 
                            to={`/order-status/${order.id}`}
                            className="text-gold hover:text-gold/80 transition-colors"
                          >
                            <Eye size={16} />
                          </Link>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
