import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabase';
import { formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Table, Utensils, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Cart() {
  const { items, updateQuantity, removeItem, total, subtotal, tax, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [tableNumber, setTableNumber] = useState('');
  const [orderType, setOrderType] = useState<'dine-in' | 'takeaway'>('dine-in');
  const [notes, setNotes] = useState('');

  const handlePlaceOrder = async () => {
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/auth');
      return;
    }

    if (orderType === 'dine-in' && !tableNumber) {
      toast.error('Please enter your table number');
      return;
    }

    setLoading(true);
    try {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          customer_name: profile?.name,
          customer_phone: profile?.phone,
          customer_email: user.email,
          table_number: tableNumber,
          order_type: orderType,
          total_amount: total,
          notes: notes,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        product_name: item.name,
        product_price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order-status/${order.id}`);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-center justify-center items-center p-6">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 bg-terracotta/5 rounded-full flex items-center justify-center mx-auto mb-6 text-terracotta/20">
              <ShoppingBag size={48} />
            </div>
            <h2 className="text-3xl font-serif font-bold text-terracotta mb-4">Your cart is empty</h2>
            <p className="text-terracotta/60 mb-8">
              Looks like you haven't added any of our delicious South Indian dishes yet.
            </p>
            <Link 
              to="/#menu" 
              className="inline-flex items-center gap-2 bg-terracotta text-white px-8 py-3 rounded-full font-bold hover:bg-terracotta/90 transition-all shadow-lg"
            >
              Explore Menu <ArrowRight size={20} />
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
        <h1 className="text-4xl font-serif font-bold text-terracotta mb-12">Your Cart</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="popLayout">
              {items.map(item => (
                <motion.div 
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-terracotta/5 flex items-center gap-6"
                >
                  <div className="w-24 h-24 rounded-xl bg-terracotta/5 flex items-center justify-center text-4xl shrink-0">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="w-full h-full object-cover rounded-xl" />
                    ) : '🍛'}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-serif font-bold text-terracotta truncate">{item.name}</h3>
                    <p className="text-gold font-bold">{formatCurrency(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 bg-terracotta/5 rounded-full px-2 py-1">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-terracotta hover:bg-terracotta hover:text-white transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="font-bold text-terracotta w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-terracotta hover:bg-terracotta hover:text-white transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="p-2 text-red-500 hover:bg-red-50 text-red-500 rounded-full transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Checkout Details */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-terracotta/5">
              <h2 className="text-2xl font-serif font-bold text-terracotta mb-6">Order Details</h2>
              
              <div className="space-y-6 mb-8">
                {/* Order Type */}
                <div>
                  <label className="block text-sm font-bold text-terracotta/60 uppercase tracking-widest mb-3">Order Type</label>
                  <div className="flex gap-2 bg-terracotta/5 p-1 rounded-xl">
                    <button 
                      onClick={() => setOrderType('dine-in')}
                      className={cn(
                        "flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all",
                        orderType === 'dine-in' ? "bg-white text-terracotta shadow-sm" : "text-terracotta/50"
                      )}
                    >
                      <Table size={18} /> Dine-In
                    </button>
                    <button 
                      onClick={() => setOrderType('takeaway')}
                      className={cn(
                        "flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all",
                        orderType === 'takeaway' ? "bg-white text-terracotta shadow-sm" : "text-terracotta/50"
                      )}
                    >
                      <Utensils size={18} /> Takeaway
                    </button>
                  </div>
                </div>

                {/* Table Number */}
                {orderType === 'dine-in' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <label className="block text-sm font-bold text-terracotta/60 uppercase tracking-widest mb-2">Table Number</label>
                    <div className="relative">
                      <Table className="absolute left-4 top-1/2 -translate-y-1/2 text-terracotta/40" size={20} />
                      <input 
                        type="text" 
                        placeholder="e.g. 12"
                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-terracotta/10 focus:ring-2 focus:ring-gold/20 outline-none"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                      />
                    </div>
                  </motion.div>
                )}

                {/* Notes */}
                <div>
                  <label className="block text-sm font-bold text-terracotta/60 uppercase tracking-widest mb-2">Special Notes</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-4 top-4 text-terracotta/40" size={20} />
                    <textarea 
                      placeholder="Any allergies or preferences?"
                      rows={3}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-terracotta/10 focus:ring-2 focus:ring-gold/20 outline-none resize-none"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-terracotta/10">
                <div className="flex justify-between text-terracotta/70">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-terracotta/70">
                  <span>GST (10%)</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between text-2xl font-serif font-bold text-terracotta pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <button 
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full mt-8 bg-terracotta text-white py-4 rounded-xl font-bold text-lg hover:bg-terracotta/90 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : (
                  <>
                    Place Order
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
  return <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className={className}><Utensils size={24} /></motion.div>;
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
