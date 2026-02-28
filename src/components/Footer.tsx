import React from 'react';
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#4A1A05] text-white pt-24 pb-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="space-y-6">
            <h2 className="text-3xl font-serif font-bold text-gold">Ayadava Demo</h2>
            <p className="text-white/70 leading-relaxed">
              Bringing the authentic taste of South India to your neighborhood. Fresh, vegetarian, and made with love.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold transition-colors">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold transition-colors">
                <Facebook size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold transition-colors">
                <Twitter size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-serif font-bold mb-6">Quick Links</h3>
            <ul className="space-y-4 text-white/70">
              <li><a href="#menu" className="hover:text-gold transition-colors">Our Menu</a></li>
              <li><a href="#story" className="hover:text-gold transition-colors">Our Story</a></li>
              <li><a href="#hours" className="hover:text-gold transition-colors">Hours & Location</a></li>
              <li><a href="/auth" className="hover:text-gold transition-colors">Login / Register</a></li>
            </ul>
          </div>

          {/* Hours */}
          <div id="hours">
            <h3 className="text-xl font-serif font-bold mb-6">Opening Hours</h3>
            <ul className="space-y-4 text-white/70">
              <li className="flex justify-between">
                <span>Mon - Fri</span>
                <span>8:00 AM - 10:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span>Saturday</span>
                <span>7:00 AM - 11:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span>Sunday</span>
                <span>7:00 AM - 10:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xl font-serif font-bold mb-6">Contact Us</h3>
            <ul className="space-y-4 text-white/70">
              <li className="flex items-start gap-3">
                <MapPin size={20} className="text-gold shrink-0" />
                <span>123 Saffron Street, <br />Temple Road, Bangalore 560001</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={20} className="text-gold shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={20} className="text-gold shrink-0" />
                <span>hello@ayadavademo.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 text-center text-white/40 text-sm">
          <p>© {new Date().getFullYear()} Ayadava Demo. All rights reserved. Built with love for South Indian Cuisine.</p>
        </div>
      </div>
    </footer>
  );
}
