import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell
} from 'recharts';
import { LayoutDashboard, TrendingUp, Users, Package, DollarSign } from 'lucide-react';

const App = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [kpis, setKpis] = useState({});
  const [trends, setTrends] = useState([]);
  const [products, setProducts] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [segments, setSegments] = useState([]);
  const [outliers, setOutliers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [kpiRes, trendRes, prodRes, custRes, segRes, outRes] = await Promise.all([
          axios.get('/api/sales/kpi'),
          axios.get('/api/sales/trends'),
          axios.get('/api/products/performance'),
          axios.get('/api/customers/top'),
          axios.get('/api/customers/segments'),
          axios.get('/api/sales/outliers')
        ]);
        setKpis(kpiRes.data);
        setTrends(trendRes.data.map(item => ({
          ...item,
          // Create a unique label like "Dec 2010" for the X-Axis
          displayDate: `${item.month_name.trim().substring(0, 3)} ${item.year}`,
          revenue: Number(item.revenue),
          cumulative: Number(item.cumulative_revenue),
          mom_growth_pct: Number(item.mom_growth_pct)
        })));
        setProducts(prodRes.data.map(item => ({
          ...item,
          revenue: Number(item.revenue)
        })));
        setTopCustomers(custRes.data);
        setSegments(segRes.data);
        setOutliers(outRes.data);
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      }
    };
    fetchData();
  }, []);

  const theme = {
    bg: darkMode ? '#1a1a1a' : '#f4f7f6',
    card: darkMode ? '#2d2d2d' : '#fff',
    text: darkMode ? '#e0e0e0' : '#2c3e50',
    border: darkMode ? '#444' : '#eee'
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div style={{ padding: '20px', backgroundColor: theme.bg, minHeight: '100vh', fontFamily: 'sans-serif', color: theme.text, transition: 'all 0.3s ease' }}>
      <header style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <LayoutDashboard size={32} color={darkMode ? '#3498db' : '#2c3e50'} />
          <h1 style={{ margin: 0 }}>Sales Intelligence</h1>
        </div>
        <button 
          onClick={() => setDarkMode(!darkMode)}
          style={{ padding: '8px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer', backgroundColor: darkMode ? '#f1c40f' : '#2c3e50', color: darkMode ? '#000' : '#fff' }}
        >
          {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </header>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{ ...cardStyle, backgroundColor: theme.card }}>
          <DollarSign color="#2ecc71" /> <h3 style={{ color: theme.text }}>Revenue</h3> 
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>${Number(kpis.total_revenue || 0).toLocaleString()}</p>
          {trends.length > 0 && (
            <span style={{ fontSize: '0.8rem', color: trends[trends.length-1].mom_growth_pct > 0 ? '#27ae60' : '#c0392b' }}>
              {trends[trends.length-1].mom_growth_pct > 0 ? '▲' : '▼'} {trends[trends.length-1].mom_growth_pct}% MoM
            </span>
          )}
        </div>
        <div style={{ ...cardStyle, backgroundColor: theme.card }}><Package color="#3498db" /> <h3 style={{ color: theme.text }}>Orders</h3> <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{Number(kpis.total_orders || 0).toLocaleString()}</p></div>
        <div style={{ ...cardStyle, backgroundColor: theme.card }}><TrendingUp color="#f1c40f" /> <h3 style={{ color: theme.text }}>Avg Order</h3> <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>${Number(kpis.avg_order_value || 0).toLocaleString()}</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Sales Trend Chart */}
        <div style={{ ...chartCardStyle, backgroundColor: theme.card }}>
          <h3 style={{ color: theme.text }}>Revenue Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trends} margin={{ left: 30, right: 30, top: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#444' : '#ccc'} vertical={false} />
              <XAxis 
                dataKey="displayDate" 
                stroke={theme.text} 
                tick={{ fontSize: 10 }} 
                interval={5} // Show every 5th label to avoid crowding
              />
              <YAxis 
                yAxisId="left" 
                stroke={theme.text} 
                width={80} 
                tickFormatter={(val) => `${(val/1000).toFixed(0)}k`}
                domain={[0, 'auto']}
              />
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                stroke={theme.text} 
                width={80} 
                tickFormatter={(val) => `${(val/1000000).toFixed(1)}M`}
                domain={[0, 'auto']}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: theme.card, color: theme.text, border: `1px solid ${theme.border}` }}
                labelStyle={{ fontWeight: 'bold', marginBottom: '5px' }}
              />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="revenue" name="Monthly" stroke="#3498db" strokeWidth={2} dot={false} connectNulls />
              <Line yAxisId="right" type="monotone" dataKey="cumulative" name="Cumulative" stroke="#9b59b6" strokeWidth={2} dot={false} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Customer Segmentation */}
        <div style={{ ...chartCardStyle, backgroundColor: theme.card }}>
          <h3 style={{ color: theme.text }}>Customer Segments</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={segments}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#444' : '#ccc'} />
              <XAxis dataKey="customer_segment" stroke={theme.text} />
              <YAxis stroke={theme.text} />
              <Tooltip contentStyle={{ backgroundColor: theme.card, color: theme.text, border: `1px solid ${theme.border}` }} />
              <Bar dataKey="customer_count" fill="#1abc9c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        {/* Top Customers Table */}
        <div style={{ ...chartCardStyle, backgroundColor: theme.card }}>
          <h3 style={{ color: theme.text }}>Top Customers</h3>
          <table style={{ ...tableStyle, color: theme.text }}>
            <thead>
              <tr style={{ backgroundColor: darkMode ? '#333' : '#f8f9fa', textAlign: 'left' }}>
                <th style={{ padding: '10px' }}>Rank</th><th>Name</th><th>Revenue</th><th>Segment</th>
              </tr>
            </thead>
            <tbody>
              {topCustomers.map((cust) => (
                <tr key={cust.customer_id} style={{ borderBottom: `1px solid ${theme.border}` }}>
                  <td style={{ padding: '10px' }}>#{cust.revenue_rank}</td>
                  <td>{cust.customer_name}</td>
                  <td>${Number(cust.total_revenue).toLocaleString()}</td>
                  <td><span style={{ ...badgeStyle, backgroundColor: cust.customer_segment === 'VIP' ? '#f1c40f' : '#bdc3c7' }}>{cust.customer_segment}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Outliers Table */}
        <div style={{ ...chartCardStyle, backgroundColor: theme.card }}>
          <h3 style={{ color: theme.text }}>High Value Orders</h3>
          <table style={{ ...tableStyle, color: theme.text }}>
            <thead>
              <tr style={{ backgroundColor: darkMode ? '#333' : '#f8f9fa', textAlign: 'left' }}>
                <th style={{ padding: '10px' }}>Order #</th><th>Amount</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {outliers.map((out) => (
                <tr key={out.order_number} style={{ borderBottom: `1px solid ${theme.border}` }}>
                  <td style={{ padding: '10px' }}>{out.order_number}</td>
                  <td>${Number(out.sales_amount).toLocaleString()}</td>
                  <td>{new Date(out.order_date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const cardStyle = { padding: '15px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', textAlign: 'center' };
const chartCardStyle = { padding: '15px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px', fontSize: '0.9rem' };
const badgeStyle = { padding: '2px 8px', borderRadius: '12px', fontSize: '0.7rem', color: '#fff', fontWeight: 'bold' };

export default App;