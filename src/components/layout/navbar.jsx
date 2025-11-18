import { useEffect, useState } from "react";
import React from "react";
import profile from '../../assets/images/tswira.jpeg';
import './navbar.css';
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  
  // Simple state to track login status
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('ustudy_user');
    return stored ? JSON.parse(stored) : null;
  }); // Set to null for not logged in, or user object for logged in
  const [showLoginModal, setShowLoginModal] = useState(false);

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

  const handleLogin = () => {
    // Simulate login - replace with your actual login logic
    const loggedInUser = {
      id: 1,
      name: "John Doe",
      email: "john@example.com"
    };
    setUser(loggedInUser);
    localStorage.setItem('ustudy_user', JSON.stringify(loggedInUser));
    window.dispatchEvent(new Event('ustudy:user-change'));
    setShowLoginModal(false);
  };

  const scrollToSignup = () => {
    // Scroll to the signup section (you'll need to add id="signup" to your signup section)
    const signupSection = document.getElementById('signup');
    if (signupSection) {
      signupSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // If user is logged in, show the full navbar with profile
  if (user) {
    return (
      <div className="navbar">
        <div className="container">
          {/* Logo */}
          <div className="logo">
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

          {/* Navigation Items */}
          <div id="leftside">
            <div className="navigationitems">
              <div onClick={() => navigate("/forums")} className="Forums">Forums</div>
              <div onClick={() => navigate("/roadmaps")} className="Roadmap">Roadmap</div>
              <div onClick={() => navigate("/groups")} className="Groups">Groups</div>
              <div onClick={() => navigate("/events")} className="Events">Events</div>
              <div onClick={() => navigate("/courses")} className="courses">Courses</div>
            </div>

            {/* Icons for logged in user */}
            <div className="nav-icons">
              <div className="lightmode">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sun" aria-hidden="true">
                  <circle cx="12" cy="12" r="4"></circle>
                  <path d="M12 2v2"></path>
                  <path d="M12 20v2"></path>
                  <path d="m4.93 4.93 1.41 1.41"></path>
                  <path d="m17.66 17.66 1.41 1.41"></path>
                  <path d="M2 12h2"></path>
                  <path d="M20 12h2"></path>
                  <path d="m6.34 17.66-1.41 1.41"></path>
                  <path d="m19.07 4.93-1.41 1.41"></path>
                </svg>
              </div>
              <div className="notification">
                <svg viewBox="-1.5 0 20 20" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" fill="#c5c3c3ff">
                  <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                  <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
                  <g id="SVGRepo_iconCarrier">
                    <title>notification_bell [#1397]</title>
                    <desc>Created with Sketch.</desc>
                    <defs></defs>
                    <g id="Page-1" stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                      <g id="Dribbble-Light-Preview" transform="translate(-181.000000, -720.000000)" fill="#898686ff">
                        <g id="icons" transform="translate(56.000000, 160.000000)">
                          <path d="M137.75,574 L129.25,574 L129.25,568 C129.25,565.334 131.375,564 133.498937,564 L133.501063,564 C135.625,564 137.75,565.334 137.75,568 L137.75,574 Z M134.5625,577 C134.5625,577.552 134.0865,578 133.5,578 C132.9135,578 132.4375,577.552 132.4375,577 L132.4375,576 L134.5625,576 L134.5625,577 Z M140.9375,574 C140.351,574 139.875,573.552 139.875,573 L139.875,568 C139.875,564.447 137.359,562.475 134.5625,562.079 L134.5625,561 C134.5625,560.448 134.0865,560 133.5,560 C132.9135,560 132.4375,560.448 132.4375,561 L132.4375,562.079 C129.641,562.475 127.125,564.447 127.125,568 L127.125,573 C127.125,573.552 126.649,574 126.0625,574 C125.476,574 125,574.448 125,575 C125,575.552 125.476,576 126.0625,576 L130.3125,576 L130.3125,577 C130.3125,578.657 131.739438,580 133.5,580 C135.260563,580 136.6875,578.657 136.6875,577 L136.6875,576 L140.9375,576 C141.524,576 142,575.552 142,575 C142,574.448 141.524,574 140.9375,574 L140.9375,574 Z" id="notification_bell-[#1397]"></path>
                        </g>
                      </g>
                    </g>
                  </g>
                </svg>
              </div>
            </div>

            {/* Profile for logged in user */}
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

  // If user is NOT logged in, show the minimal navbar with login and sign up buttons
  return (
    <div className="navbar navbar-minimal">
      <div className="container">
        {/* Logo */}
        <div className="logo">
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

        {/* Login and Sign Up Buttons for non-logged in users */}
        <div className="auth-buttons">
          <button onClick={() => setShowLoginModal(true)} className="login-btn">
            Login
          </button>
          <button onClick={scrollToSignup} className="signup-btn">
            Sign Up
          </button>
        </div>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button 
              onClick={() => setShowLoginModal(false)}
              className="modal-close"
            >
              ×
            </button>
            <h2 className="modal-title">Welcome Back</h2>
            <p className="modal-subtitle">Sign in to your uStudy account to continue learning</p>
            
            <div className="modal-form">
              <div className="form-group">
                <label className="modal-label">Email</label>
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  className="modal-input"
                />
              </div>

              <div className="form-group">
                <label className="modal-label">Password</label>
                <input 
                  type="password" 
                  placeholder="Enter your password"
                  className="modal-input"
                />
              </div>

              <button onClick={handleLogin} className="modal-submit-btn">
                Sign In
              </button>

              <p className="modal-footer-text">
                Don't have an account?{' '}
                <button onClick={() => {
                  setShowLoginModal(false);
                  scrollToSignup();
                }} className="link-btn">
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