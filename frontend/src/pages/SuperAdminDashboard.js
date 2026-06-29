import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StatsBar from '../components/StatsBar';

const statusClass = {
  Pending: 'badge badge-pending',
  'In Progress': 'badge badge-progress',
  Resolved: 'badge badge-resolved',
  Rejected: 'badge badge-rejected'
};

const SuperAdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/complaints/stats');
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComplaints = async () => {
    try {
      const params = categoryFilter ? { category: categoryFilter } : {};
      const { data } = await api.get('/complaints', { params });
      setComplaints(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaints');
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchStats();
  }, []);

  useEffect(() => {
    fetchComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      setComplaints(complaints.filter((c) => c._id !== id));
      fetchStats();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete complaint');
    }
  };

  return (
    <div>
      <h2>Super Admin Dashboard — System-Wide Reports</h2>
      {error && <p className="error-text">{error}</p>}

      <StatsBar stats={stats} />

      {stats && stats.byCategory.length > 0 && (
        <>
          <h3>Complaints by Category</h3>
          <table className="table" style={{ marginBottom: 24 }}>
            <thead>
              <tr><th>Category</th><th>Complaints</th></tr>
            </thead>
            <tbody>
              {stats.byCategory.map((row) => (
                <tr key={row.category}>
                  <td>{row.category}</td>
                  <td>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h3>All Complaints</h3>
      <div className="filter-bar">
        <label>Filter by Category: </label>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {complaints.length === 0 ? (
        <p>No complaints found.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Student</th>
              <th>Category</th>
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
                <td>{c.category?.name}</td>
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

export default SuperAdminDashboard;
