import { useEffect, useState } from "react";
import React from "react";
import profile from '../../assets/images/tswira.jpeg';
import './navbar.css';
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('ustudy_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 🔐 Login form state & validation
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    const syncUser = () => {
      const stored = localStorage.getItem('ustudy_user');
      setUser(stored ? JSON.parse(stored) : null);
    };

    window.addEventListener('storage', syncUser);
    window.addEventListener('ustudy:user-change', syncUser);
    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('ustudy:user-change', syncUser);
    };
  }, []);

  // ✅ Validation helpers
  const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const isValidPassword = (password) => {
    // At least 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return re.test(password);
  };

  // ✏️ Handle input changes with validation
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setLoginEmail(value);
    if (!value) {
      setEmailError('Email is required');
    } else if (!isValidEmail(value)) {
      setEmailError('Please enter a valid email');
    } else {
      setEmailError('');
    }
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setLoginPassword(value);
    if (!value) {
      setPasswordError('Password is required');
    } else if (!isValidPassword(value)) {
      setPasswordError('Password must be 8+ chars with uppercase, lowercase, number, and symbol');
    } else {
      setPasswordError('');
    }
  };

  // ✅ Handle real login (only if valid)
  const handleLogin = () => {
    // Re-validate just in case
    if (!isValidEmail(loginEmail)) {
      setEmailError('Please enter a valid email');
      return;
    }
    if (!isValidPassword(loginPassword)) {
      setPasswordError('Password does not meet requirements');
      return;
    }

    // ✅ Simulate successful login
    const loggedInUser = {
      id: 1,
      name: "Alex Chen",
      email: loginEmail,
    };
    setUser(loggedInUser);
    localStorage.setItem('ustudy_user', JSON.stringify(loggedInUser));
    window.dispatchEvent(new Event('ustudy:user-change'));
    
    // Reset & close
    setLoginEmail('');
    setLoginPassword('');
    setEmailError('');
    setPasswordError('');
    setShowLoginModal(false);
  };

  const scrollToSignup = () => {
    const signupSection = document.getElementById('signup');
    if (signupSection) {
      signupSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Clear login form when modal closes
  const closeLoginModal = () => {
    setShowLoginModal(false);
    setLoginEmail('');
    setLoginPassword('');
    setEmailError('');
    setPasswordError('');
  };

  // Determine if login button should be enabled
  const isLoginValid = isValidEmail(loginEmail) && isValidPassword(loginPassword);

  if (user) {
    // ... (your logged-in navbar JSX remains unchanged)
    return (
      <div className="navbar">
        <div className="container">
          <div
            className="logo"
            onClick={() => navigate("/")}
            onKeyDown={(e) => e.key === 'Enter' && navigate("/")}
            role="button"
            tabIndex={0}
          >
            <div className="logopic">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-brain w-8 h-8 neon-cyan" aria-hidden="true">
                <path d="M12 18V5"></path>
                <path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"></path>
                <path d="M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5"></path>
                <path d="M17.997 5.125a4 4 0 0 1 2.526 5.77"></path>
                <path d="M18 18a4 4 0 0 0 2-7.464"></path>
                <path d="M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517"></path>
                <path d="M6 18a4 4 0 0 1-2-7.464"></path>
                <path d="M6.003 5.125a4 4 0 0 0-2.526 5.77"></path>
              </svg>
            </div>
            <div className="logotext">uStudy</div>
          </div>

          <button 
            className="hamburger-menu"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className={isMobileMenuOpen ? 'open' : ''}></span>
            <span className={isMobileMenuOpen ? 'open' : ''}></span>
            <span className={isMobileMenuOpen ? 'open' : ''}></span>
          </button>

          <div id="leftside" className={isMobileMenuOpen ? 'mobile-open' : ''}>
            <div className="navigationitems">
              <div onClick={() => { navigate("/forums"); setIsMobileMenuOpen(false); }} className="Forums">Forums</div>
              <div onClick={() => { navigate("/roadmaps"); setIsMobileMenuOpen(false); }} className="Roadmap">Roadmap</div>
              <div onClick={() => { navigate("/groups"); setIsMobileMenuOpen(false); }} className="Groups">Groups</div>
              <div onClick={() => { navigate("/events"); setIsMobileMenuOpen(false); }} className="Events">Events</div>
              <div onClick={() => { navigate("/courses"); setIsMobileMenuOpen(false); }} className="courses">Courses</div>
            </div>

            <div className="nav-icons">
              
              
            </div>

            <div
              className="profile"
              role="button"
              tabIndex={0}
              onClick={() => navigate("/profile")}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  navigate("/profile");
                }
              }}
            >
              <img src={profile} alt="Profile" className="profile-pic" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 🚪 Non-logged-in version with enhanced login modal
  return (
    <div className="navbar navbar-minimal">
      <div className="container">
        <div
          className="logo"
          onClick={() => navigate("/")}
          onKeyDown={(e) => e.key === 'Enter' && navigate("/")}
          role="button"
          tabIndex={0}
        >
          <div className="logopic">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-brain w-8 h-8 neon-cyan" aria-hidden="true">
              <path d="M12 18V5"></path>
              <path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"></path>
              <path d="M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5"></path>
              <path d="M17.997 5.125a4 4 0 0 1 2.526 5.77"></path>
              <path d="M18 18a4 4 0 0 0 2-7.464"></path>
              <path d="M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517"></path>
              <path d="M6 18a4 4 0 0 1-2-7.464"></path>
              <path d="M6.003 5.125a4 4 0 0 0-2.526 5.77"></path>
            </svg>
          </div>
          <div className="logotext">uStudy</div>
        </div>

        <button 
          className="hamburger-menu"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span className={isMobileMenuOpen ? 'open' : ''}></span>
          <span className={isMobileMenuOpen ? 'open' : ''}></span>
          <span className={isMobileMenuOpen ? 'open' : ''}></span>
        </button>

        <div className={`auth-buttons ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          <button onClick={() => { setShowLoginModal(true); setIsMobileMenuOpen(false); }} className="login-btn">
            Login
          </button>
          <button onClick={() => { scrollToSignup(); setIsMobileMenuOpen(false); }} className="signup-btn">
            Sign Up
          </button>
        </div>
      </div>

      {/* 🔐 Enhanced Login Modal with Validation */}
      {showLoginModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button onClick={closeLoginModal} className="modal-close">×</button>
            <h2 className="modal-title">Welcome Back</h2>
            <p className="modal-subtitle">Sign in to your uStudy account to continue learning</p>
            
            <div className="modal-form">
              <div className="form-group">
                <label className="modal-label">Email</label>
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  className={`modal-input ${emailError ? 'error' : ''}`}
                  value={loginEmail}
                  onChange={handleEmailChange}
                  onBlur={handleEmailChange}
                />
                {emailError && <p className="error-text">{emailError}</p>}
              </div>

              <div className="form-group">
                <label className="modal-label">Password</label>
                <input 
                  type="password" 
                  placeholder="Enter your password"
                  className={`modal-input ${passwordError ? 'error' : ''}`}
                  value={loginPassword}
                  onChange={handlePasswordChange}
                  onBlur={handlePasswordChange}
                />
                {passwordError && <p className="error-text">{passwordError}</p>}
              </div>

              <button 
                onClick={handleLogin} 
                disabled={!isLoginValid}
                className={`modal-submit-btn ${isLoginValid ? 'valid' : ''}`}
              >
                Sign In
              </button>

              <p className="modal-footer-text">
                Don't have an account?{' '}
                <button 
                  onClick={() => {
                    closeLoginModal();
                    scrollToSignup();
                  }} 
                  className="link-btn"
                >
                  Sign up here
                </button>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}