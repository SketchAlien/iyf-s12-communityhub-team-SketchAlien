import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginRegister.css';
import { saveSession } from './session';

export default function LoginRegister({ initialIsRegister = false }) {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(initialIsRegister);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'tenant', // 'tenant' or 'landlord'
  });

  // State to toggle password visibility for both fields
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [passwordErrors, setPasswordErrors] = useState({
    hasLength: false,
    hasLower: false,
    hasUpper: false,
    hasNumber: false,
    hasSpecial: false,
  });

  const API_URL = import.meta.env.VITE_API_URL;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'password') {
      setPasswordErrors({
        hasLength: value.length >= 8,
        hasLower: /[a-z]/.test(value),
        hasUpper: /[A-Z]/.test(value),
        hasNumber: /\d/.test(value),
        hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(value),
      });
    }
  };

  const handleRoleSelect = (selectedRole) => {
    setFormData((prev) => ({ ...prev, role: selectedRole }));
  };

  const isPasswordStrong = () => Object.values(passwordErrors).every(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = formData.email.trim().toLowerCase();
    setIsLoading(true);

    if (isRegister) {
      if (!isPasswordStrong()) {
        alert('Please make sure your password meets all security requirements.');
        setIsLoading(false);
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        alert('Passwords do not match!');
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.fullName,
            email,
            password: formData.password,
            role: formData.role,
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          alert('Registration successful! Please log in.');
          setIsRegister(false);
        } else {
          alert(data.message || 'Registration failed.');
        }
      } catch (err) {
        console.error('Network error:', err);
        alert('Unable to connect to the backend server.');
      } finally {
        setIsLoading(false);
      }
    } else {
      try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password: formData.password,
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          if (
            typeof data.token !== 'string' ||
            !data.token ||
            !data.user ||
            !['tenant', 'landlord'].includes(data.user.role)
          ) {
            alert('Login succeeded, but the server did not return session data.');
            return;
          }
          saveSession(data);
          navigate('/listings');
        } else {
          alert(data.message || 'Invalid email or password.');
        }
      } catch (err) {
        console.error('Network error:', err);
        alert('Unable to connect to the backend server.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="neumo-wrapper">
      <div className="neumo-card">
        <div className="lock-icon-box">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>

        <div className="neumo-header">
          <h2>{isRegister ? 'Create Account' : 'Welcome'}</h2>
          <p>{isRegister ? 'Start your house-hunting journey' : 'Login to continue your journey'}</p>
        </div>

        <form onSubmit={handleSubmit} className="neumo-form">
          {isRegister && (
            <div className="role-selector">
              <button
                type="button"
                className={`role-btn ${formData.role === 'tenant' ? 'active' : ''}`}
                onClick={() => handleRoleSelect('tenant')}
              >
                I'm a Tenant
              </button>
              <button
                type="button"
                className={`role-btn ${formData.role === 'landlord' ? 'active' : ''}`}
                onClick={() => handleRoleSelect('landlord')}
              >
                I'm a Landlord
              </button>
            </div>
          )}

          {isRegister && (
            <div className="neumo-input-box">
              <input type="text" name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} required />
            </div>
          )}

          <div className="neumo-input-box">
            <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
          </div>

          {/* Main Password field with toggle */}
          <div className="neumo-input-box password-box">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="eye-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {isRegister && formData.password.length > 0 && (
            <div className="password-criteria">
              <p>Password must have:</p>
              <ul>
                <li className={passwordErrors.hasLength ? 'met' : 'unmet'}>8+ characters</li>
                <li className={passwordErrors.hasLower ? 'met' : 'unmet'}>Lowercase letter (a-z)</li>
                <li className={passwordErrors.hasUpper ? 'met' : 'unmet'}>Uppercase letter (A-Z)</li>
                <li className={passwordErrors.hasNumber ? 'met' : 'unmet'}>Number (0-9)</li>
                <li className={passwordErrors.hasSpecial ? 'met' : 'unmet'}>Special character (!@#$...)</li>
              </ul>
            </div>
          )}

          {/* Confirm Password field with toggle */}
          {isRegister && (
            <div className="neumo-input-box password-box">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="eye-toggle-btn"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          )}

          {!isRegister && (
            <div className="form-options">
              <label className="remember-me">
                <input type="checkbox" /> Remember me
              </label>
              <a href="#forgot" className="forgot-link">Forgot Password?</a>
            </div>
          )}

          <button type="submit" className="neumo-btn" disabled={isLoading}>
            {isLoading ? 'Please wait...' : isRegister ? 'CREATE ACCOUNT' : 'Login'}
          </button>
        </form>

        <div className="neumo-footer">
          <p>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button type="button" className="switch-link" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Login here' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}