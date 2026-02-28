import React, { useState, useEffect } from 'react';
import { supabase, type Product } from '../services/supabase';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';
import { Star, ChevronRight, ChevronLeft } from 'lucide-react';

export default function FeaturedItems() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const { addItem } = useCart();

  useEffect(() => {
    const fetchFeatured = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_featured', true)
        .eq('is_available', true)
        .limit(6);
      if (data) setFeatured(data);
    };
    fetchFeatured();
  }, []);

  if (featured.length === 0) return null;

  return (
    <section className="py-24 px-6 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-terracotta mb-4">Chef's Favourites</h2>
            <p className="text-terracotta/60">The most loved dishes from our kitchen, hand-picked for you.</p>
          </div>
          <div className="hidden md:flex gap-2">
            <button className="p-3 rounded-full border border-terracotta/10 hover:bg-terracotta hover:text-white transition-all">
              <ChevronLeft size={24} />
            </button>
            <button className="p-3 rounded-full border border-terracotta/10 hover:bg-terracotta hover:text-white transition-all">
              <ChevronRight size={24} />
            </button>
          </div>
        </div>

        <div className="flex gap-8 overflow-x-auto pb-8 no-scrollbar snap-x">
          {featured.map((product) => (
            <motion.div
              key={product.id}
              whileHover={{ y: -10 }}
              className="min-w-[300px] md:min-w-[350px] snap-start bg-cream rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-terracotta/5"
            >
              <div className="h-48 relative">
                {product.image_url ? (
                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gold/10 flex items-center justify-center text-5xl">🍛</div>
                )}
                <div className="absolute top-4 right-4 bg-gold text-white p-2 rounded-full shadow-lg">
                  <Star size={16} fill="currentColor" />
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-serif font-bold text-terracotta mb-2">{product.name}</h3>
                <p className="text-sm text-terracotta/60 mb-4 line-clamp-2">{product.description}</p>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-gold">{formatCurrency(product.price)}</span>
                  <button 
                    onClick={() => addItem(product)}
                    className="bg-terracotta text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-terracotta/90 transition-all"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
