import React from 'react';

interface TopbarProps {
  title: string;
}

const Topbar: React.FC<TopbarProps> = ({ title }) => {
  return (
    <div className="topbar">
      <div className="page-title">{title}</div>
      <div className="topbar-badges">
        <div className="badge badge-green">
          <div className="status-dot dot-green"></div>
          All systems operational
        </div>
        <div className="badge badge-amber">CINC project</div>
        <div className="badge badge-blue">CPROB project</div>
      </div>
    </div>
  );
};

export default Topbar;
