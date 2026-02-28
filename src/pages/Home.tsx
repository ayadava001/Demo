import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import FeaturedItems from '../components/FeaturedItems';
import Menu from '../components/Menu';
import Story from '../components/Story';
import Footer from '../components/Footer';
import { motion } from 'motion/react';

export default function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen"
    >
      <Navbar />
      <Hero />
      <FeaturedItems />
      <Menu />
      <Story />
      <Footer />
    </motion.div>
  );
}
