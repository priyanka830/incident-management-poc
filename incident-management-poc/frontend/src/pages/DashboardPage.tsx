import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Layout/Sidebar';
import Topbar from '../components/Layout/Topbar';
import { incidentService } from '../services/incidentService';
import { JiraIncident, DashboardMetrics } from '../types/incident.types';
import { formatDateTime } from '../utils/dateUtils';

const DashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentIncidents, setRecentIncidents] = useState<JiraIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [productFilter, setProductFilter] = useState('all');
  const [sevFilter, setSevFilter] = useState('all');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [metricsData, incidentsData] = await Promise.all([
        incidentService.getDashboardMetrics(),
        incidentService.getRecentIncidents(7),
      ]);
      setMetrics(metricsData);
      setRecentIncidents(incidentsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductFilterChange = async (product: string) => {
    setProductFilter(product);
    try {
      const metricsData = await incidentService.getDashboardMetrics({
        product: product === 'all' ? undefined : product,
      });
      setMetrics(metricsData);
    } catch (error) {
      console.error('Error updating metrics:', error);
    }
  };

  const getSeverityClass = (severity: string): string => {
    if (severity.includes('1')) return 'sev-1';
    if (severity.includes('2')) return 'sev-2';
    if (severity.includes('3')) return 'sev-3';
    if (severity.includes('4')) return 'sev-4';
    return 'sev-3';
  };

  const getSeverityLabel = (severity: string): string => {
    if (severity.includes('1')) return 'S1';
    if (severity.includes('2')) return 'S2';
    if (severity.includes('3')) return 'S3';
    if (severity.includes('4')) return 'S4';
    return 'S3';
  };

  const getProductBreakdownArray = () => {
    if (!metrics?.productBreakdown) return [];
    const entries = Object.entries(metrics.productBreakdown);
    const maxCount = Math.max(...entries.map(([, count]) => count));
    return entries.map(([product, count]) => ({
      product,
      count,
      percentage: (count / maxCount) * 100,
    }));
  };

  const getBarColor = (index: number): string => {
    const colors = [
      'var(--accent)',
      'var(--purple)',
      'var(--green)',
      'var(--amber)',
      'var(--red)',
      'var(--teal)',
    ];
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <div className="shell">
        <Sidebar />
        <div className="main">
          <Topbar title="Dashboard" />
          <div className="content">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <Topbar title="Dashboard" />
        <div className="content">
          {/* Metrics - 4 cards (removed Avg resolution time) */}
          <div className="metrics">
            <div className="metric metric-blue">
              <div className="metric-label">
                Total incidents
                <select
                  id="dash-product-filter"
                  className="mini-select accent"
                  value={productFilter}
                  onChange={(e) => handleProductFilterChange(e.target.value)}
                >
                  <option value="all">All products</option>
                  <option value="Aconex">Aconex</option>
                  <option value="Unifier MT">Unifier MT</option>
                  <option value="P6">P6</option>
                  <option value="Lobby">Lobby</option>
                  <option value="Opower">Opower</option>
                  <option value="E&W">E&W</option>
                  <option value="OPC">OPC</option>
                  <option value="Comms">Comms</option>
                  <option value="URI">URI</option>
                  <option value="Events">Events</option>
                </select>
              </div>
              <div className="metric-value">{metrics?.totalIncidents || 0}</div>
              <div className="metric-sub">
                Last 12 months · {productFilter === 'all' ? 'All products' : productFilter}
              </div>
            </div>

            <div className="metric metric-red">
              <div className="metric-label">
                Incidents by severity
                <select
                  id="dash-sev-filter"
                  className="mini-select red"
                  value={sevFilter}
                  onChange={(e) => setSevFilter(e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="Sev1">Sev1</option>
                  <option value="Sev2">Sev2</option>
                  <option value="Sev3">Sev3</option>
                  <option value="Sev4">Sev4</option>
                </select>
              </div>
              <div className="metric-value">
                {sevFilter === 'all'
                  ? (metrics?.sev1Count || 0) + (metrics?.sev2Count || 0)
                  : sevFilter === 'Sev1'
                  ? metrics?.sev1Count || 0
                  : sevFilter === 'Sev2'
                  ? metrics?.sev2Count || 0
                  : sevFilter === 'Sev3'
                  ? metrics?.sev3Count || 0
                  : metrics?.sev4Count || 0}
              </div>
              <div className="sev-breakdown">
                <span className="sev1-text">Sev1: {metrics?.sev1Count || 0}</span>
                <span className="sev2-text">Sev2: {metrics?.sev2Count || 0}</span>
              </div>
            </div>

            <div className="metric metric-green">
              <div className="metric-label">RCAs completed</div>
              <div className="metric-value">{metrics?.rcaCompleted || 0}</div>
              <div className="metric-sub">CPROB tickets · status: Done</div>
            </div>

            <div className="metric metric-purple">
              <div className="metric-label">RCAs pending</div>
              <div className="metric-value">{metrics?.rcaPending || 0}</div>
              <div className="metric-sub">CPROB tickets · status: In Progress</div>
            </div>
          </div>

          {/* Grid with 2 cards */}
          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Recent incidents</div>
                  <div className="card-sub">Last 7 days · All products</div>
                </div>
                <button className="btn btn-accent" onClick={() => window.location.href = '/search'}>
                  View all
                </button>
              </div>

              <div>
                {recentIncidents.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '40px' }}>
                    No recent incidents
                  </div>
                ) : (
                  recentIncidents.map((incident) => (
                    <div key={incident.key} className="inc-row">
                      <div className="inc-key">{incident.key}</div>
                      <div className="inc-sum">{incident.summary}</div>
                      <div className="inc-prod">{incident.product}</div>
                      <div className={`sev-pill ${getSeverityClass(incident.severity)}`}>
                        {getSeverityLabel(incident.severity)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Incidents by product</div>
                  <div className="card-sub">Last 30 days</div>
                </div>
              </div>

              <div>
                {getProductBreakdownArray().length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '40px' }}>
                    No data available
                  </div>
                ) : (
                  getProductBreakdownArray().map((item, index) => (
                    <div key={item.product} className="bar-row">
                      <div className="bar-label">{item.product}</div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${item.percentage}%`,
                            background: getBarColor(index),
                          }}
                        ></div>
                      </div>
                      <div className="bar-val">{item.count}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
