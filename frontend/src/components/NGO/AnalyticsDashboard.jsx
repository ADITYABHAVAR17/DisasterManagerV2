import React, { useState, useEffect } from 'react';
import { useNGOAuth } from '../../contexts/NGOAuthContext';

const AnalyticsDashboard = () => {
  const { getAuthHeaders, user } = useNGOAuth();
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('week');
  const [selectedMetric, setSelectedMetric] = useState('response');
  const [exportFormat, setExportFormat] = useState('json');

  useEffect(() => {
    fetchAnalytics();
  }, [timeframe]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/ngo/analytics?timeframe=${timeframe}`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = async () => {
    try {
      const response = await fetch(`/api/ngo/analytics/export?format=${exportFormat}&timeframe=${timeframe}`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `ngo_analytics_${timeframe}.${exportFormat}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const formatDuration = (minutes) => {
    if (minutes < 60) return `${minutes}min`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ${minutes % 60}min`;
    return `${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h`;
  };

  const KPICard = ({ title, value, change, changeType, icon }) => (
    <div className="kpi-card">
      <div className="kpi-header">
        <span className="kpi-icon">{icon}</span>
        <h3>{title}</h3>
      </div>
      <div className="kpi-value">
        <span className="value">{value}</span>
        {change && (
          <span className={`change ${changeType}`}>
            {changeType === 'positive' ? '↗' : '↘'} {change}
          </span>
        )}
      </div>
    </div>
  );

  const ChartContainer = ({ title, children }) => (
    <div className="chart-container">
      <div className="chart-header">
        <h3>{title}</h3>
      </div>
      <div className="chart-content">
        {children}
      </div>
    </div>
  );

  const SimpleBarChart = ({ data, color = '#007bff' }) => {
    const maxValue = Math.max(...data.map(d => d.value));
    
    return (
      <div className="simple-bar-chart">
        {data.map((item, index) => (
          <div key={index} className="bar-item">
            <div className="bar-label">{item.label}</div>
            <div className="bar-container">
              <div 
                className="bar"
                style={{ 
                  width: `${(item.value / maxValue) * 100}%`,
                  backgroundColor: color
                }}
              />
              <span className="bar-value">{item.value}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const StatusBreakdown = ({ data }) => (
    <div className="status-breakdown">
      {Object.entries(data).map(([status, count]) => (
        <div key={status} className="status-item">
          <div className="status-indicator" data-status={status}></div>
          <span className="status-label">{status}</span>
          <span className="status-count">{count}</span>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="analytics-dashboard loading">
        <div className="loading-spinner">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <h2>Analytics Dashboard</h2>
        <div className="dashboard-controls">
          <select 
            value={timeframe} 
            onChange={(e) => setTimeframe(e.target.value)}
            className="timeframe-select"
          >
            <option value="day">Last 24 Hours</option>
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="quarter">Last Quarter</option>
            <option value="year">Last Year</option>
          </select>
          
          <select 
            value={exportFormat} 
            onChange={(e) => setExportFormat(e.target.value)}
            className="export-select"
          >
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
            <option value="pdf">PDF</option>
          </select>
          
          <button onClick={exportData} className="export-btn">
            📊 Export Data
          </button>
          
          <button onClick={fetchAnalytics} className="refresh-btn">
            🔄 Refresh
          </button>
        </div>
      </div>

      {analytics.overview && (
        <div className="kpi-section">
          <div className="kpi-grid">
            <KPICard
              title="Total Requests"
              value={analytics.overview.totalRequests}
              change={analytics.overview.requestsChange}
              changeType={analytics.overview.requestsChange > 0 ? 'positive' : 'negative'}
              icon="📋"
            />
            
            <KPICard
              title="Response Rate"
              value={formatPercentage(analytics.overview.responseRate)}
              change={analytics.overview.responseRateChange && formatPercentage(analytics.overview.responseRateChange)}
              changeType={analytics.overview.responseRateChange > 0 ? 'positive' : 'negative'}
              icon="⚡"
            />
            
            <KPICard
              title="Avg Response Time"
              value={formatDuration(analytics.overview.avgResponseTime)}
              change={analytics.overview.responseTimeChange && formatDuration(analytics.overview.responseTimeChange)}
              changeType={analytics.overview.responseTimeChange < 0 ? 'positive' : 'negative'}
              icon="⏱️"
            />
            
            <KPICard
              title="Active Volunteers"
              value={analytics.overview.activeVolunteers}
              change={analytics.overview.volunteersChange}
              changeType={analytics.overview.volunteersChange > 0 ? 'positive' : 'negative'}
              icon="👥"
            />
            
            <KPICard
              title="Resolution Rate"
              value={formatPercentage(analytics.overview.resolutionRate)}
              change={analytics.overview.resolutionRateChange && formatPercentage(analytics.overview.resolutionRateChange)}
              changeType={analytics.overview.resolutionRateChange > 0 ? 'positive' : 'negative'}
              icon="✅"
            />
            
            <KPICard
              title="Equipment Utilization"
              value={formatPercentage(analytics.overview.equipmentUtilization)}
              change={analytics.overview.equipmentChange && formatPercentage(analytics.overview.equipmentChange)}
              changeType={analytics.overview.equipmentChange > 0 ? 'positive' : 'negative'}
              icon="🛠️"
            />
          </div>
        </div>
      )}

      <div className="charts-section">
        <div className="charts-grid">
          {analytics.requestsByType && (
            <ChartContainer title="Requests by Type">
              <SimpleBarChart 
                data={Object.entries(analytics.requestsByType).map(([type, count]) => ({
                  label: type,
                  value: count
                }))}
                color="#28a745"
              />
            </ChartContainer>
          )}

          {analytics.requestsByPriority && (
            <ChartContainer title="Requests by Priority">
              <SimpleBarChart 
                data={Object.entries(analytics.requestsByPriority).map(([priority, count]) => ({
                  label: priority,
                  value: count
                }))}
                color="#dc3545"
              />
            </ChartContainer>
          )}

          {analytics.volunteerPerformance && (
            <ChartContainer title="Top Volunteers">
              <SimpleBarChart 
                data={analytics.volunteerPerformance.slice(0, 10).map(volunteer => ({
                  label: volunteer.name,
                  value: volunteer.completedAssignments
                }))}
                color="#007bff"
              />
            </ChartContainer>
          )}

          {analytics.responseTimesByHour && (
            <ChartContainer title="Response Times by Hour">
              <SimpleBarChart 
                data={analytics.responseTimesByHour.map((time, hour) => ({
                  label: `${hour}:00`,
                  value: Math.round(time)
                }))}
                color="#ffc107"
              />
            </ChartContainer>
          )}
        </div>
      </div>

      {analytics.statusBreakdown && (
        <div className="breakdown-section">
          <div className="breakdown-grid">
            <div className="breakdown-card">
              <h3>Request Status Breakdown</h3>
              <StatusBreakdown data={analytics.statusBreakdown.requests} />
            </div>
            
            <div className="breakdown-card">
              <h3>Assignment Status Breakdown</h3>
              <StatusBreakdown data={analytics.statusBreakdown.assignments} />
            </div>
            
            {analytics.statusBreakdown.equipment && (
              <div className="breakdown-card">
                <h3>Equipment Status</h3>
                <StatusBreakdown data={analytics.statusBreakdown.equipment} />
              </div>
            )}
          </div>
        </div>
      )}

      {analytics.trends && (
        <div className="trends-section">
          <ChartContainer title="Daily Trends">
            <div className="trends-grid">
              {analytics.trends.daily && analytics.trends.daily.map((day, index) => (
                <div key={index} className="trend-day">
                  <div className="day-label">{new Date(day.date).toLocaleDateString()}</div>
                  <div className="day-metrics">
                    <span className="metric">📋 {day.requests}</span>
                    <span className="metric">✅ {day.completed}</span>
                    <span className="metric">👥 {day.volunteers}</span>
                  </div>
                </div>
              ))}
            </div>
          </ChartContainer>
        </div>
      )}

      {analytics.alerts && analytics.alerts.length > 0 && (
        <div className="alerts-section">
          <h3>Performance Alerts</h3>
          <div className="alerts-list">
            {analytics.alerts.map((alert, index) => (
              <div key={index} className={`alert alert-${alert.severity}`}>
                <span className="alert-icon">
                  {alert.severity === 'high' ? '🚨' : alert.severity === 'medium' ? '⚠️' : 'ℹ️'}
                </span>
                <div className="alert-content">
                  <strong>{alert.title}</strong>
                  <p>{alert.message}</p>
                </div>
                <span className="alert-time">{new Date(alert.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="insights-section">
        <h3>Key Insights</h3>
        <div className="insights-grid">
          {analytics.insights && analytics.insights.map((insight, index) => (
            <div key={index} className="insight-card">
              <h4>{insight.title}</h4>
              <p>{insight.description}</p>
              {insight.recommendation && (
                <div className="recommendation">
                  <strong>Recommendation:</strong> {insight.recommendation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;