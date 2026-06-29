import React from 'react';
import { Link } from 'react-router-dom';

const statusClass = {
  Pending: 'badge badge-pending',
  'In Progress': 'badge badge-progress',
  Resolved: 'badge badge-resolved',
  Rejected: 'badge badge-rejected'
};

const ComplaintCard = ({ complaint }) => {
  return (
    <div className="card">
      <div className="card-header">
        <h3>{complaint.title}</h3>
        <span className={statusClass[complaint.status]}>{complaint.status}</span>
      </div>
      <p className="card-category">
        Category: {complaint.category?.name || 'N/A'}
      </p>
      <p className="card-description">{complaint.description.slice(0, 100)}{complaint.description.length > 100 ? '...' : ''}</p>
      <Link className="btn btn-small" to={`/complaints/${complaint._id}`}>View Details</Link>
    </div>
  );
};

export default ComplaintCard;
