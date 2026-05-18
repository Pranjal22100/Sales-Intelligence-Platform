import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell
} from 'recharts';
import { LayoutDashboard, TrendingUp, Users, Package, DollarSign } from 'lucide-react';

const App = () => {
  const [kpis, setKpis] = useState({});
  const [trends, setTrends] = useState([]);
  const [products, setProducts] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);

  useEffect(() => {
    // Fetch all analytics data
    const fetchData = async () => {
      try {
        const [kpiRes, trendRes, prodRes, custRes] = await Promise.all([
          axios.get('/api/sales/kpi'),
          axios.get('/api/sales/trends'),
          axios.get('/api/products/performance'),
          axios.get('/api/customers/top')
        ]);
        setKpis(kpiRes.data);
        
        // Convert string values to numbers for Recharts
        setTrends(trendRes.data.map(item => ({
          ...item,
          revenue: Number(item.revenue)
        })));
        
        setProducts(prodRes.data.map(item => ({
          ...item,
          revenue: Number(item.revenue)
        })));

        setTopCustomers(custRes.data);
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      }
    };
    fetchData();
  }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div style={{ padding: '20px', backgroundColor: '#f4f7f6', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <header style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <LayoutDashboard size={32} color="#2c3e50" />
        <h1 style={{ color: '#2c3e50', margin: 0 }}>Sales Intelligence Dashboard</h1>
      </header>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={cardStyle}><DollarSign color="#2ecc71" /> <h3>Revenue</h3> <p>${Number(kpis.total_revenue || 0).toLocaleString()}</p></div>
        <div style={cardStyle}><Package color="#3498db" /> <h3>Orders</h3> <p>{Number(kpis.total_orders || 0).toLocaleString()}</p></div>
        <div style={cardStyle}><TrendingUp color="#f1c40f" /> <h3>Avg Order</h3> <p>${Number(kpis.avg_order_value || 0).toLocaleString()}</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Sales Trend Chart */}
        <div style={chartCardStyle}>
          <h3>Monthly Revenue Trend (2010-2014)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month_name" />
              <YAxis />
              <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
              <Line type="monotone" dataKey="revenue" stroke="#3498db" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Product Category Chart */}
        <div style={chartCardStyle}>
          <h3>Revenue by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie 
                data={products} 
                dataKey="revenue" 
                nameKey="category" 
                cx="50%" 
                cy="50%" 
                outerRadius={80} 
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {products.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Customers Table */}
      <div style={{ ...chartCardStyle, marginTop: '20px' }}>
        <h3>Top 10 Customers by Revenue</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa', textAlign: 'left' }}>
              <th style={tableHeaderStyle}>Rank</th>
              <th style={tableHeaderStyle}>Customer Name</th>
              <th style={tableHeaderStyle}>Total Revenue</th>
            </tr>
          </thead>
          <tbody>
            {topCustomers.map((cust) => (
              <tr key={cust.revenue_rank} style={{ borderBottom: '1px solid #eee' }}>
                <td style={tableCellStyle}>#{cust.revenue_rank}</td>
                <td style={tableCellStyle}>{cust.customer_name}</td>
                <td style={tableCellStyle}>${Number(cust.total_revenue).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const tableHeaderStyle = { padding: '12px', borderBottom: '2px solid #dee2e6' };
const tableCellStyle = { padding: '12px' };

const cardStyle = {
  backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', textAlign: 'center'
};

const chartCardStyle = {
  backgroundColor: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
};

export default App;