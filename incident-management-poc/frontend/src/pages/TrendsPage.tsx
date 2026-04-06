import React from 'react';
import Sidebar from '../components/Layout/Sidebar';
import Topbar from '../components/Layout/Topbar';

const TrendsPage: React.FC = () => {
  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <Topbar title="Trends & Analytics" />
        <div className="content">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Trends & Analytics</div>
                <div className="card-sub">Historical incident trends and patterns</div>
              </div>
            </div>
            <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '60px 20px' }}>
              <h3 style={{ marginBottom: '12px' }}>Trends & Analytics Coming Soon</h3>
              <p style={{ fontSize: '13px' }}>
                This section will display incident trends, resolution time analytics, and patterns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrendsPage;
