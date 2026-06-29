import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const statusOptions = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const ComplaintDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Student edit fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Admin/Superadmin fields
  const [status, setStatus] = useState('');
  const [adminRemarks, setAdminRemarks] = useState('');

  const fetchComplaint = async () => {
    try {
      const { data } = await api.get(`/complaints/${id}`);
      setComplaint(data);
      setTitle(data.title);
      setDescription(data.description);
      setStatus(data.status);
      setAdminRemarks(data.adminRemarks || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaint');
    }
  };

  useEffect(() => {
    fetchComplaint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStudentUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/complaints/${id}`, { title, description });
      setSuccess('Complaint updated successfully');
      fetchComplaint();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleAdminUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/complaints/${id}`, { status, adminRemarks });
      setSuccess('Status updated successfully');
      fetchComplaint();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      navigate(-1);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete complaint');
    }
  };

  if (error) return <p className="error-text">{error}</p>;
  if (!complaint) return <p>Loading...</p>;

  const isOwnerStudent = user.role === 'student' && complaint.student._id === user._id;
  const canStudentEdit = isOwnerStudent && complaint.status === 'Pending';
  const canAdminAct = user.role === 'admin' || user.role === 'superadmin';

  return (
    <div className="form-page">
      <h2>Complaint Details</h2>
      {success && <p className="success-text">{success}</p>}

      <div className="card">
        <p><strong>Title:</strong> {complaint.title}</p>
        <p><strong>Category:</strong> {complaint.category?.name}</p>
        <p><strong>Submitted by:</strong> {complaint.student?.name} ({complaint.student?.email})</p>
        <p><strong>Status:</strong> {complaint.status}</p>
        <p><strong>Description:</strong> {complaint.description}</p>
        {complaint.adminRemarks && <p><strong>Admin Remarks:</strong> {complaint.adminRemarks}</p>}
        <p><strong>Submitted On:</strong> {new Date(complaint.createdAt).toLocaleString()}</p>
      </div>

      {canStudentEdit && (
        <>
          <h3>Edit Complaint</h3>
          <form onSubmit={handleStudentUpdate} className="form">
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />

            <label>Description</label>
            <textarea rows="4" value={description} onChange={(e) => setDescription(e.target.value)} required />

            <button type="submit" className="btn">Save Changes</button>
          </form>
          <button className="btn btn-danger" onClick={handleDelete}>Delete Complaint</button>
        </>
      )}

      {canAdminAct && (
        <>
          <h3>Update Status</h3>
          <form onSubmit={handleAdminUpdate} className="form">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <label>Remarks (visible to student)</label>
            <textarea rows="3" value={adminRemarks} onChange={(e) => setAdminRemarks(e.target.value)} />

            <button type="submit" className="btn">Update Complaint</button>
          </form>
          <button className="btn btn-danger" onClick={handleDelete}>Delete Complaint</button>
        </>
      )}
    </div>
  );
};

export default ComplaintDetails;
