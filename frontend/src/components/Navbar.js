import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">Campus Complaint System</Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>

        {user && user.role === 'student' && (
          <>
            <Link to="/add-complaint">Add Complaint</Link>
            <Link to="/my-complaints">My Complaints</Link>
          </>
        )}

        {user && user.role === 'admin' && (
          <>
            <Link to="/admin-dashboard">Admin Dashboard</Link>
            <Link to="/admin-students">My Students</Link>
          </>
        )}

        {user && user.role === 'superadmin' && (
          <>
            <Link to="/superadmin-dashboard">Reports & Complaints</Link>
            <Link to="/manage-users">Manage Users</Link>
            <Link to="/manage-categories">Manage Categories</Link>
            <Link to="/manage-announcements">Announcements</Link>
          </>
        )}

        {!user && (
          <Link to="/login">Login / Sign Up</Link>
        )}

        {user && (
          <button className="btn-logout" onClick={handleLogout}>
            Logout ({user.name})
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
