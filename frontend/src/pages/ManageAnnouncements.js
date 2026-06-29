import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const ManageAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchAnnouncements = async () => {
    try {
      const { data } = await api.get('/announcements');
      setAnnouncements(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load announcements');
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/announcements', { title, message });
      setSuccess('Announcement posted');
      setTitle('');
      setMessage('');
      fetchAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post announcement');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      setAnnouncements(announcements.filter((a) => a._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete announcement');
    }
  };

  return (
    <div>
      <h2>Manage Announcements</h2>
      <p>Announcements posted here appear on the Home page for all logged-in users.</p>

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      <form onSubmit={handleCreate} className="form">
        <label>Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />

        <label>Message</label>
        <textarea rows="3" value={message} onChange={(e) => setMessage(e.target.value)} required />

        <button type="submit" className="btn">Post Announcement</button>
      </form>

      <h3>Posted Announcements</h3>
      {announcements.length === 0 ? (
        <p>No announcements yet.</p>
      ) : (
        announcements.map((a) => (
          <div key={a._id} className="announcement">
            <div className="card-header">
              <h4>{a.title}</h4>
              <button className="btn btn-small btn-danger" onClick={() => handleDelete(a._id)}>Delete</button>
            </div>
            <p>{a.message}</p>
            <span className="announcement-meta">
              Posted by {a.postedBy?.name} on {new Date(a.createdAt).toLocaleDateString()}
            </span>
          </div>
        ))
      )}
    </div>
  );
};

export default ManageAnnouncements;
