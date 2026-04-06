import React from 'react';
import Sidebar from '../components/Layout/Sidebar';
import Topbar from '../components/Layout/Topbar';

const RCAPage: React.FC = () => {
  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <Topbar title="RCA Tracking" />
        <div className="content">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">RCA Tracking</div>
                <div className="card-sub">Root Cause Analysis tickets from CPROB project</div>
              </div>
            </div>
            <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '60px 20px' }}>
              <h3 style={{ marginBottom: '12px' }}>RCA Tracking Coming Soon</h3>
              <p style={{ fontSize: '13px' }}>
                This section will display RCA tickets from the CPROB project.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RCAPage;
