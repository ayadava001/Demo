import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, type Order, type OrderItem } from '../services/supabase';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';
import { CheckCircle2, Clock, Utensils, Package, Truck, XCircle, ArrowLeft } from 'lucide-react';

const statusSteps = [
  { id: 'pending', label: 'Pending', icon: Clock, color: 'text-amber-500' },
  { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2, color: 'text-blue-500' },
  { id: 'preparing', label: 'Preparing', icon: Utensils, color: 'text-purple-500' },
  { id: 'ready', label: 'Ready', icon: Package, color: 'text-green-500' },
  { id: 'delivered', label: 'Delivered', icon: Truck, color: 'text-gray-500' },
];

export default function OrderStatus() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchOrder();
      
      // Real-time subscription
      const channel = supabase
        .channel(`order-${id}`)
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${id}`
        }, (payload) => {
          setOrder(payload.new as Order);
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [id]);

  const fetchOrder = async () => {
    try {
      const [orderRes, itemsRes] = await Promise.all([
        supabase.from('orders').select('*').eq('id', id).single(),
        supabase.from('order_items').select('*').eq('order_id', id)
      ]);

      if (orderRes.data) setOrder(orderRes.data);
      if (itemsRes.data) setItems(itemsRes.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Navbar /><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-terracotta"></div></div>;
  if (!order) return <div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 flex items-center justify-center text-center p-6"><div><h2 className="text-2xl font-serif font-bold text-terracotta mb-4">Order not found</h2><Link to="/" className="text-gold font-bold">Return Home</Link></div></div><Footer /></div>;

  const currentStatusIndex = statusSteps.findIndex(s => s.id === order.status);

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="pt-32 pb-24 px-6 max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-terracotta/60 hover:text-gold transition-colors mb-8">
          <ArrowLeft size={20} /> Back to Home
        </Link>

        <div className="bg-white rounded-3xl shadow-xl border border-terracotta/5 overflow-hidden">
          <div className="bg-terracotta p-8 text-white">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-white/60 text-sm uppercase tracking-widest mb-1">Order ID</p>
                <h1 className="text-xl font-mono font-bold">#{order.id.slice(0, 8)}</h1>
              </div>
              <div className="text-right">
                <p className="text-white/60 text-sm uppercase tracking-widest mb-1">Total Amount</p>
                <p className="text-2xl font-serif font-bold text-gold">{formatCurrency(order.total_amount)}</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            {/* Status Stepper */}
            <div className="relative mb-12">
              <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-100" />
              <div 
                className="absolute top-5 left-0 h-0.5 bg-gold transition-all duration-500" 
                style={{ width: `${(currentStatusIndex / (statusSteps.length - 1)) * 100}%` }}
              />
              
              <div className="relative flex justify-between">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = index <= currentStatusIndex;
                  const isCurrent = index === currentStatusIndex;

                  return (
                    <div key={step.id} className="flex flex-col items-center">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all duration-300",
                        isActive ? "bg-gold text-white shadow-lg scale-110" : "bg-white text-gray-300 border-2 border-gray-100",
                        isCurrent && "ring-4 ring-gold/20"
                      )}>
                        <Icon size={20} />
                      </div>
                      <span className={cn(
                        "mt-3 text-[10px] font-bold uppercase tracking-wider",
                        isActive ? "text-terracotta" : "text-gray-300"
                      )}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Info */}
            <div className="grid grid-cols-2 gap-8 mb-8 p-6 bg-terracotta/5 rounded-2xl">
              <div>
                <p className="text-terracotta/40 text-xs font-bold uppercase tracking-widest mb-2">Customer</p>
                <p className="font-bold text-terracotta">{order.customer_name}</p>
                <p className="text-sm text-terracotta/60">{order.customer_phone}</p>
              </div>
              <div>
                <p className="text-terracotta/40 text-xs font-bold uppercase tracking-widest mb-2">Order Type</p>
                <p className="font-bold text-terracotta capitalize">{order.order_type}</p>
                {order.table_number && <p className="text-sm text-terracotta/60">Table {order.table_number}</p>}
              </div>
            </div>

            {/* Items */}
            <div className="space-y-4">
              <h3 className="font-serif font-bold text-xl text-terracotta mb-4">Order Summary</h3>
              {items.map(item => (
                <div key={item.id} className="flex justify-between items-center py-3 border-b border-terracotta/5 last:border-0">
                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 bg-terracotta/5 rounded-lg flex items-center justify-center text-sm font-bold text-terracotta">
                      {item.quantity}x
                    </span>
                    <span className="font-medium text-terracotta">{item.product_name}</span>
                  </div>
                  <span className="font-bold text-terracotta">{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
            </div>

            {order.notes && (
              <div className="mt-8 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                <p className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-1">Special Instructions</p>
                <p className="text-amber-900 italic">"{order.notes}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
