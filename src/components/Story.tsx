import React from 'react';
import { motion } from 'motion/react';

export default function Story() {
  return (
    <section id="story" className="py-24 px-6 bg-terracotta text-white overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-4xl md:text-6xl font-serif font-bold mb-8">Our Heritage, <br />Your Table.</h2>
          <p className="text-lg md:text-xl font-light leading-relaxed mb-8 opacity-90">
            Ayadava Demo was born from a simple dream: to bring the authentic, soul-warming flavors of South Indian home cooking to the modern world. Our recipes have been passed down through three generations, preserving the traditional techniques that make our Dosas crispier and our Sambar richer.
          </p>
          <p className="text-lg md:text-xl font-light leading-relaxed opacity-90">
            Every spice is hand-ground, every batter is fermented naturally, and every dish is served with the warmth of Indian hospitality. We believe that food is not just sustenance, but a celebration of culture and love.
          </p>
          
          <div className="mt-12 flex items-center gap-8">
            <div className="text-center">
              <span className="block text-4xl font-serif font-bold text-gold">1984</span>
              <span className="text-sm uppercase tracking-widest opacity-60">Established</span>
            </div>
            <div className="w-px h-12 bg-white/20" />
            <div className="text-center">
              <span className="block text-4xl font-serif font-bold text-gold">100%</span>
              <span className="text-sm uppercase tracking-widest opacity-60">Vegetarian</span>
            </div>
            <div className="w-px h-12 bg-white/20" />
            <div className="text-center">
              <span className="block text-4xl font-serif font-bold text-gold">50+</span>
              <span className="text-sm uppercase tracking-widest opacity-60">Authentic Dishes</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="aspect-square rounded-full overflow-hidden border-8 border-white/10 shadow-2xl">
            <img 
              src="https://picsum.photos/seed/south-indian-food/800/800" 
              alt="Traditional South Indian Cooking"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          {/* Decorative Gold Ring */}
          <div className="absolute -inset-4 border-2 border-gold/30 rounded-full animate-spin-slow pointer-events-none" />
        </motion.div>
      </div>
    </section>
  );
}
