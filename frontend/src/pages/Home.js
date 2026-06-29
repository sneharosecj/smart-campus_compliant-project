import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import ComplaintCard from '../components/ComplaintCard';

const features = [
  {
    title: 'Submit a Complaint',
    text: 'Pick a department, describe the issue, and submit in under a minute.'
  },
  {
    title: 'Track Status',
    text: 'Watch your complaint move through Pending, In Progress, Resolved, or Rejected.'
  },
  {
    title: 'Routed Automatically',
    text: "Every complaint goes straight to the right department's queue."
  },
  {
    title: 'Role-Based Dashboards',
    text: 'Students, Admins, and the Super Admin each see exactly what they need.'
  },
  {
    title: 'Edit Before Pickup',
    text: "Students can correct or withdraw a complaint while it's still Pending."
  },
  {
    title: 'Campus Announcements',
    text: 'Important notices from the Super Admin show up right on this page.'
  }
];

const Home = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;
      try {
        const [complaintsRes, announcementsRes] = await Promise.all([
          api.get('/complaints'),
          api.get('/announcements')
        ]);
        setComplaints(complaintsRes.data.slice(0, 5));
        setAnnouncements(announcementsRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUserData();
  }, [user]);

  return (
    <div>
      {/* HERO */}
      <div className="hero">
        <h1>Smart Campus Complaint &amp; Issue Tracking System</h1>
        <p>Report campus issues, track their progress, and get them resolved quickly.</p>

        {!user ? (
          <Link to="/login" className="btn">Get Started</Link>
        ) : (
          <>
            {user.role === 'student' && <Link to="/add-complaint" className="btn">Submit a Complaint</Link>}
            {user.role === 'admin' && <Link to="/admin-dashboard" className="btn">Go to Admin Dashboard</Link>}
            {user.role === 'superadmin' && <Link to="/superadmin-dashboard" className="btn">View Reports</Link>}
          </>
        )}
      </div>

      {/* LOGGED-IN: announcements + recent activity */}
      {user && announcements.length > 0 && (
        <>
          <h2>Announcements</h2>
          <div className="announcement-list">
            {announcements.map((a) => (
              <div key={a._id} className="announcement">
                <h4>{a.title}</h4>
                <p>{a.message}</p>
                <span className="announcement-meta">
                  Posted by {a.postedBy?.name} on {new Date(a.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {user && complaints.length > 0 && (
        <>
          <h2>Recent Complaints</h2>
          <div className="grid">
            {complaints.map((c) => (
              <ComplaintCard key={c._id} complaint={c} />
            ))}
          </div>
        </>
      )}

      {/* FEATURES */}
      <h2>What the System Does</h2>
      <div className="grid">
        {features.map((f) => (
          <div key={f.title} className="card">
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        ))}
      </div>

      {/* ABOUT */}
      <h2>About</h2>
      <p>
        The Smart Campus Complaint &amp; Issue Tracking System helps students report campus
        issues — hostel, library, transport, IT, and more — and get them routed straight to the
        department that can fix them. Department Admins manage complaints for their own area,
        while the Super Admin oversees the whole campus.
      </p>
    </div>
  );
};

export default Home;
