import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Tells the difference between "backend responded with an error" (e.g. wrong
// password) and "request never reached the backend" (server down / wrong URL /
// MongoDB not connected) - the second case is the usual cause of a generic
// failure message with no obvious reason.
const getErrorMessage = (err, fallback) => {
  if (err.response) {
    return err.response.data?.message || fallback;
  }
  if (err.request) {
    return 'Cannot reach the server. Make sure the backend is running on http://localhost:5000 and MongoDB is connected.';
  }
  return err.message || fallback;
};

const Auth = () => {
  const location = useLocation();
  // If someone lands on /register, default the tab to "register"; otherwise "login"
  const [mode, setMode] = useState(location.pathname === '/register' ? 'register' : 'login');

  // Shared + form-specific fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await login(email, password);

      if (data.role === 'student') navigate('/');
      else if (data.role === 'admin') navigate('/admin-dashboard');
      else if (data.role === 'superadmin') navigate('/superadmin-dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'));
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    }
  };

  return (
    <div className="form-page">
      <div className="auth-tabs">
        <button
          className={`auth-tab ${mode === 'login' ? 'auth-tab-active' : ''}`}
          onClick={() => switchMode('login')}
        >
          Login
        </button>
        <button
          className={`auth-tab ${mode === 'register' ? 'auth-tab-active' : ''}`}
          onClick={() => switchMode('register')}
        >
          Sign Up
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {mode === 'login' ? (
        <form onSubmit={handleLoginSubmit} className="form">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <button type="submit" className="btn">Login</button>
        </form>
      ) : (
        <form onSubmit={handleRegisterSubmit} className="form">
          <label>Full Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <label>Confirm Password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />

          <button type="submit" className="btn">Create Account</button>
        </form>
      )}

      <p>
        {mode === 'login' ? (
          <>Don't have an account? <span className="link-text" onClick={() => switchMode('register')}>Sign up here</span></>
        ) : (
          <>Already have an account? <span className="link-text" onClick={() => switchMode('login')}>Login here</span></>
        )}
      </p>
    </div>
  );
};

export default Auth;
