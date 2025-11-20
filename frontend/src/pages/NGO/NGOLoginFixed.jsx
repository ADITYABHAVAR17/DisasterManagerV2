import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useNGOAuth } from '../../contexts/NGOAuthContext';

const NGOLogin = () => {
  const navigate = useNavigate();
  const { login, isLoading, error } = useNGOAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [localError, setLocalError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (localError) setLocalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!formData.email || !formData.password) {
      setLocalError('Please fill in all fields');
      return;
    }

    try {
      await login(formData.email, formData.password);
      navigate('/ngo/dashboard');
    } catch (err) {
      setLocalError(err.message || 'Login failed');
    }
  };

  return (
    <div className="ngo-auth-container">
      <div className="ngo-auth-card">
        <div className="ngo-auth-header">
          <h2>NGO Portal Login</h2>
          <p>Access your disaster response dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="ngo-auth-form">
          {(error || localError) && (
            <div className="error-message">
              {localError || error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your organization email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button 
            type="submit" 
            className="ngo-auth-button"
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="ngo-auth-links">
          <Link to="/ngo/register" className="link">
            New organization? Register here
          </Link>
          <Link to="/ngo/forgot-password" className="link">
            Forgot password?
          </Link>
          <Link to="/" className="link">
            Back to main site
          </Link>
        </div>

        <div className="ngo-auth-info">
          <h4>Role-based Access</h4>
          <ul>
            <li><strong>Org Admin:</strong> Full organization management</li>
            <li><strong>Operations Coordinator:</strong> Triage and assignments</li>
            <li><strong>Field Lead:</strong> Field operations and reporting</li>
            <li><strong>Data Officer:</strong> Analytics and reporting</li>
            <li><strong>Viewer:</strong> Read-only dashboard access</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default NGOLogin;