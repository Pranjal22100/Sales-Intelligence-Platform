import React from 'react';
import { DollarSign, Package, TrendingUp } from 'lucide-react';

const KpiCards = ({ kpis, trends, theme, cardStyle }) => {
  const latestTrend = trends[trends.length - 1] || {};
  
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
      <div style={{ ...cardStyle, backgroundColor: theme.card }}>
        <DollarSign color="#2ecc71" /> <h3 style={{ color: theme.text }}>Revenue</h3> 
        <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>${Number(kpis.total_revenue || 0).toLocaleString()}</p>
        {trends.length > 0 && (
          <span style={{ fontSize: '0.8rem', color: latestTrend.mom_growth_pct > 0 ? '#27ae60' : '#c0392b' }}>
            {latestTrend.mom_growth_pct > 0 ? '▲' : '▼'} {latestTrend.mom_growth_pct}% MoM
          </span>
        )}
      </div>
      <div style={{ ...cardStyle, backgroundColor: theme.card }}>
        <Package color="#3498db" /> <h3 style={{ color: theme.text }}>Orders</h3> 
        <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{Number(kpis.total_orders || 0).toLocaleString()}</p>
      </div>
      <div style={{ ...cardStyle, backgroundColor: theme.card }}>
        <TrendingUp color="#f1c40f" /> <h3 style={{ color: theme.text }}>Avg Order</h3> 
        <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>${Number(kpis.avg_order_value || 0).toLocaleString()}</p>
      </div>
    </div>
  );
};

export default KpiCards;