import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatsBar from '../components/StatsBar';

const statusClass = {
  Pending: 'badge badge-pending',
  'In Progress': 'badge badge-progress',
  Resolved: 'badge badge-resolved',
  Rejected: 'badge badge-rejected'
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const fetchComplaints = async () => {
    try {
      const [complaintsRes, statsRes] = await Promise.all([
        api.get('/complaints'),
        api.get('/complaints/stats')
      ]);
      setComplaints(complaintsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaints');
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      setComplaints(complaints.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete complaint');
    }
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <p>
        Category: <strong>{user.category?.name}</strong>
        {' · '}
        <Link to="/admin-students">View students in my category</Link>
      </p>
      {error && <p className="error-text">{error}</p>}
      <StatsBar stats={stats} />

      {complaints.length === 0 ? (
        <p>No complaints assigned to your category yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Student</th>
              <th>Status</th>
              <th>Submitted On</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c._id}>
                <td>{c.title}</td>
                <td>{c.student?.name}</td>
                <td><span className={statusClass[c.status]}>{c.status}</span></td>
                <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                <td className="actions">
                  <Link className="btn btn-small" to={`/complaints/${c._id}`}>View / Update</Link>
                  <button className="btn btn-small btn-danger" onClick={() => handleDelete(c._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminDashboard;
