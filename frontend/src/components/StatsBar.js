import React from 'react';

// Simple counters used across Student / Admin / Super Admin dashboards
// to satisfy the "Dashboard and Reports" / "view statistics" requirements.
const StatsBar = ({ stats }) => {
  if (!stats) return null;

  return (
    <div className="stats-bar">
      <div className="stat-box stat-total">
        <span className="stat-number">{stats.total}</span>
        <span className="stat-label">Total</span>
      </div>
      <div className="stat-box stat-pending">
        <span className="stat-number">{stats.pending}</span>
        <span className="stat-label">Pending</span>
      </div>
      <div className="stat-box stat-progress">
        <span className="stat-number">{stats.inProgress}</span>
        <span className="stat-label">In Progress</span>
      </div>
      <div className="stat-box stat-resolved">
        <span className="stat-number">{stats.resolved}</span>
        <span className="stat-label">Resolved</span>
      </div>
      <div className="stat-box stat-rejected">
        <span className="stat-number">{stats.rejected}</span>
        <span className="stat-label">Rejected</span>
      </div>
    </div>
  );
};

export default StatsBar;
