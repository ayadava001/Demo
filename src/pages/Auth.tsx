import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, Phone, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success('Welcome back!');
        navigate('/');
      } else {
        const { data: { user }, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        
        if (user) {
          const { error: profileError } = await supabase.from('profiles').insert({
            id: user.id,
            name,
            phone,
            role: email === 'rajputayush0109@gmail.com' ? 'admin' : 'customer'
          });
          if (profileError) throw profileError;
        }
        
        toast.success('Account created successfully!');
        navigate('/');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen warm-gradient flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-cream rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-8">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-serif font-bold text-terracotta mb-2">Ayadava Demo</h1>
            <p className="text-terracotta/60">
              {isLogin ? 'Welcome back to authentic flavors' : 'Join our family of food lovers'}
            </p>
          </div>

          <div className="flex bg-terracotta/5 p-1 rounded-xl mb-8">
            <button 
              onClick={() => setIsLogin(true)}
              className={cn(
                "flex-1 py-2 rounded-lg font-semibold transition-all",
                isLogin ? "bg-white text-terracotta shadow-sm" : "text-terracotta/50"
              )}
            >
              Login
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={cn(
                "flex-1 py-2 rounded-lg font-semibold transition-all",
                !isLogin ? "bg-white text-terracotta shadow-sm" : "text-terracotta/50"
              )}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4"
                >
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-terracotta/40" size={20} />
                    <input 
                      type="text" 
                      placeholder="Full Name"
                      required={!isLogin}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-terracotta/10 focus:ring-2 focus:ring-gold/20 outline-none"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-terracotta/40" size={20} />
                    <input 
                      type="tel" 
                      placeholder="Phone Number"
                      required={!isLogin}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-terracotta/10 focus:ring-2 focus:ring-gold/20 outline-none"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-terracotta/40" size={20} />
              <input 
                type="email" 
                placeholder="Email Address"
                required
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-terracotta/10 focus:ring-2 focus:ring-gold/20 outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-terracotta/40" size={20} />
              <input 
                type="password" 
                placeholder="Password"
                required
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-terracotta/10 focus:ring-2 focus:ring-gold/20 outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-terracotta text-white py-4 rounded-xl font-bold text-lg hover:bg-terracotta/90 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : (
                <>
                  {isLogin ? 'Login' : 'Create Account'}
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          {isLogin && (
            <div className="mt-6 text-center">
              <button className="text-sm text-terracotta/60 hover:text-gold transition-colors">
                Forgot your password?
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
