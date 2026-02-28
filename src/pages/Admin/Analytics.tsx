import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { formatCurrency } from '../../lib/utils';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  Title, 
  Tooltip, 
  Legend, 
  ArcElement 
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function AdminAnalytics() {
  const [revenueData, setRevenueData] = useState<any>(null);
  const [categoryData, setCategoryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data: orders } = await supabase.from('orders').select('*').order('created_at');
      const { data: items } = await supabase.from('order_items').select('*, products(category_id)');

      if (orders) {
        // Group revenue by day
        const dailyRevenue: Record<string, number> = {};
        orders.forEach(order => {
          const date = new Date(order.created_at).toLocaleDateString();
          dailyRevenue[date] = (dailyRevenue[date] || 0) + order.total_amount;
        });

        setRevenueData({
          labels: Object.keys(dailyRevenue),
          datasets: [{
            label: 'Revenue',
            data: Object.values(dailyRevenue),
            borderColor: '#C9A84C',
            backgroundColor: 'rgba(201, 168, 76, 0.1)',
            fill: true,
            tension: 0.4
          }]
        });
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  if (loading) return <div>Loading analytics...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-serif font-bold text-terracotta">Analytics & Insights</h2>
        <p className="text-terracotta/60">Track your restaurant's performance and growth over time.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-terracotta/5">
          <h3 className="text-xl font-serif font-bold text-terracotta mb-6">Revenue Trend</h3>
          {revenueData && <Line data={revenueData} options={{ responsive: true }} />}
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-terracotta/5">
          <h3 className="text-xl font-serif font-bold text-terracotta mb-6">Orders by Day</h3>
          {revenueData && <Bar data={revenueData} options={{ responsive: true }} />}
        </div>
      </div>
    </div>
  );
}
