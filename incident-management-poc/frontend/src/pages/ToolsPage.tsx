import React from 'react';
import Sidebar from '../components/Layout/Sidebar';
import Topbar from '../components/Layout/Topbar';

const ToolsPage: React.FC = () => {
  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <Topbar title="Analysis Tools" />
        <div className="content">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Analysis Tools</div>
                <div className="card-sub">Tools for incident analysis</div>
              </div>
            </div>
            <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '60px 20px' }}>
              <h3 style={{ marginBottom: '12px' }}>Analysis Tools Coming Soon</h3>
              <p style={{ fontSize: '13px' }}>
                This section will include log analyzers, metric correlators, and error classifiers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolsPage;
