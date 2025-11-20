import React, { useState } from 'react';

const DashboardStats = ({ data }) => {
  const [timeframe, setTimeframe] = useState('7');

  const statCards = [
    {
      title: 'Total Requests',
      value: data?.summary?.totalRequests || 0,
      icon: '📋',
      color: '#3498db',
      trend: '+12% this week'
    },
    {
      title: 'Active Volunteers',
      value: data?.summary?.activeVolunteers || 0,
      icon: '👥',
      color: '#28a745',
      trend: '4 online now'
    },
    {
      title: 'Resolved Requests',
      value: data?.summary?.resolvedRequests || 0,
      icon: '✅',
      color: '#17a2b8',
      trend: `${data?.summary?.totalRequests > 0 ? Math.round((data.summary.resolvedRequests / data.summary.totalRequests) * 100) : 0}% resolution rate`
    },
    {
      title: 'Avg Response Time',
      value: `${data?.summary?.averageResponseTimeMinutes || 0}m`,
      icon: '⏱️',
      color: '#ffc107',
      trend: '-5min from last week'
    }
  ];

  return (
    <div className="dashboard-stats">
      <div className="stats-header">
        <h3>Dashboard Overview</h3>
        <select 
          value={timeframe} 
          onChange={(e) => setTimeframe(e.target.value)}
          className="timeframe-select"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card" style={{ borderLeftColor: stat.color }}>
            <div className="stat-header">
              <span className="stat-icon">{stat.icon}</span>
              <span className="stat-value" style={{ color: stat.color }}>
                {stat.value}
              </span>
            </div>
            <h4 className="stat-title">{stat.title}</h4>
            <p className="stat-trend">{stat.trend}</p>
          </div>
        ))}
      </div>

      {data?.breakdown && (
        <div className="stats-breakdown">
          <div className="breakdown-section">
            <h4>Requests by Type</h4>
            <div className="breakdown-chart">
              {data.breakdown.requestsByType.map((item, index) => (
                <div key={index} className="breakdown-item">
                  <span className="breakdown-label">{item._id}</span>
                  <span className="breakdown-value">{item.count}</span>
                  <div 
                    className="breakdown-bar"
                    style={{ 
                      width: `${(item.count / Math.max(...data.breakdown.requestsByType.map(r => r.count))) * 100}%`,
                      backgroundColor: ['#3498db', '#28a745', '#ffc107', '#e74c3c', '#9b59b6'][index % 5]
                    }}
                  ></div>
                </div>
              ))}
            </div>
          </div>

          <div className="breakdown-section">
            <h4>Requests by Priority</h4>
            <div className="breakdown-chart">
              {data.breakdown.requestsByPriority.map((item, index) => (
                <div key={index} className="breakdown-item">
                  <span className="breakdown-label">{item._id}</span>
                  <span className="breakdown-value">{item.count}</span>
                  <div 
                    className="breakdown-bar"
                    style={{ 
                      width: `${(item.count / Math.max(...data.breakdown.requestsByPriority.map(r => r.count))) * 100}%`,
                      backgroundColor: {
                        immediate: '#dc3545',
                        high: '#fd7e14', 
                        medium: '#ffc107',
                        low: '#28a745'
                      }[item._id] || '#6c757d'
                    }}
                  ></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardStats;