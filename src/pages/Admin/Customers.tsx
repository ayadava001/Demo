import React, { useState, useEffect } from 'react';
import { supabase, type Profile } from '../../services/supabase';
import { motion } from 'motion/react';
import { Search, Mail, Phone, Calendar, Shield, UserX } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setCustomers(data || []);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone?.includes(searchQuery)
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-serif font-bold text-terracotta">Customer Directory</h2>
        <p className="text-terracotta/60">View and manage your restaurant's customer base.</p>
      </div>

      <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-terracotta/5">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-terracotta/40" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or phone..."
            className="w-full pl-12 pr-4 py-2 rounded-xl border border-terracotta/10 focus:ring-2 focus:ring-gold/20 outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-terracotta/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-terracotta/5 text-terracotta/40 text-[10px] font-bold uppercase tracking-widest">
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Joined</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terracotta/5">
              {filteredCustomers.map(customer => (
                <tr key={customer.id} className="hover:bg-terracotta/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-terracotta/5 flex items-center justify-center text-terracotta font-bold">
                        {customer.name[0]}
                      </div>
                      <span className="text-sm font-bold text-terracotta">{customer.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-xs text-terracotta/60 flex items-center gap-2">
                        <Phone size={12} /> {customer.phone || 'N/A'}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                      customer.role === 'admin' ? "bg-gold/10 text-gold" : "bg-terracotta/5 text-terracotta/60"
                    )}>
                      {customer.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-terracotta/60">
                    {new Date(customer.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-terracotta/40 hover:text-gold transition-colors" title="Change Role">
                        <Shield size={18} />
                      </button>
                      <button className="p-2 text-terracotta/40 hover:text-red-500 transition-colors" title="Deactivate">
                        <UserX size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
