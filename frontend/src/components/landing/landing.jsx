import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Users,
  Target,
  Globe,
  TrendingUp,
  MessageSquare,
  Brain,
  Calendar,
  Play,
  Upload,
  X,
  ArrowRight,
  BookOpen,
  UserPlus,
  MessageCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Landing.css';

export default function Landing() {
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isStudent, setIsStudent] = useState(true);

  const learningTracks = [
    {
      id: 1,
      title: 'Advanced Machine Learning',
      instructor: 'Dr. Sarah Johnson',
      progress: 65,
      next: 'Deep Learning Fundamentals',
      level: 'Advanced'
    },
    {
      id: 2,
      title: 'Data Structures & Algorithms',
      instructor: 'Prof. Michael Chen',
      progress: 80,
      next: 'Graph Algorithms',
      level: 'Intermediate'
    },
    {
      id: 3,
      title: 'React Development Masterclass',
      instructor: 'Alex Rodriguez',
      progress: 45,
      next: 'State Management with Redux',
      level: 'Beginner'
    }
  ];

  const quickActions = [
    {
      id: 1,
      title: 'Generate Study Roadmap',
      description: 'Get an AI-personalized plan',
      icon: <Sparkles size={18} />
    },
    {
      id: 2,
      title: 'Find Study Partners',
      description: 'Match with peers',
      icon: <UserPlus size={18} />
    },
    {
      id: 3,
      title: 'Ask Community',
      description: 'Share a quick question',
      icon: <MessageCircle size={18} />
    },
    {
      id: 4,
      title: 'Browse Events',
      description: 'Workshops & sessions',
      icon: <Calendar size={18} />
    }
  ];

  const upcomingEvents = [
    {
      id: 1,
      title: 'AI Ethics Workshop',
      schedule: 'Today, 3:00 PM',
      attendees: '24 attending',
      tag: 'Workshop'
    },
    {
      id: 2,
      title: 'Data Structures Study Session',
      schedule: 'Tomorrow, 10:00 AM',
      attendees: '8 attending',
      tag: 'Study Group'
    },
    {
      id: 3,
      title: 'Machine Learning Project Demo',
      schedule: 'Friday, 2:00 PM',
      attendees: '45 attending',
      tag: 'Presentation'
    }
  ];

  const aiRecommendations = [
    {
      id: 1,
      title: 'Deep Learning Specialization',
      description: 'Perfect next step after your current ML course. 92% match for your learning style.',
      matchRate: '92%'
    },
    {
      id: 2,
      title: 'Ethical AI Certification',
      description: 'Balance technical growth with ethical leadership. Recommended for your goals.',
      matchRate: '88%'
    }
  ];

  const studyGroups = [
    {
      id: 1,
      title: 'Machine Learning Masters',
      members: '12 members • AI/ML',
      status: 'Active now',
      badge: '3'
    },
    {
      id: 2,
      title: 'Graph Theory Circle',
      members: '8 members • Algorithms',
      status: 'Session at 5 PM',
      badge: 'Live'
    }
  ];

  const handleToggleUserType = (type) => {
    setIsStudent(type === 'student');
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      // Call login from AuthContext
      await login(formData.email, formData.password);
      setShowLoginModal(false);
      setFormData({ email: '', password: '', name: '' });
      setFormErrors({});
      // Navigate to a protected route after login
      navigate('/forums');
    } catch (err) {
      console.error("Login failed", err);
      // Basic error handling - can be improved with UI feedback
      setFormErrors({ email: err.message || 'Login failed', password: err.message || 'Login failed' });
      alert(err.message || 'Login failed. Please check your credentials.');
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    // Get form data from signup form
    const signupForm = event.target;
    const nameInput = signupForm.querySelector('input[type="text"]');
    const emailInput = signupForm.querySelector('input[type="email"]');
    const passwordInput = signupForm.querySelector('input[type="password"]');

    if (!nameInput || !emailInput || !passwordInput) {
      return;
    }

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Validate signup form
    if (!name || name.length < 2) {
      alert('Please enter a valid name (at least 2 characters)');
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert('Please enter a valid email address');
      return;
    }

    if (!password || password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    // Use email prefix as username
    const username = email.split('@')[0];
    const fullname = name;
    // const role = isStudent ? 'student' : 'teacher'; // Role handling might need backend support if passing as param, currently backend defaults to student

    try {
      // Call register from AuthContext
      await register(username, fullname, email, password);

      // Clear form
      nameInput.value = '';
      emailInput.value = '';
      passwordInput.value = '';

      // Navigate to a protected route after signup
      navigate('/forums');
    } catch (err) {
      console.error("Signup failed", err);
      alert(err.message || 'Signup failed. Please try again.');
    }
  };

  const renderDashboard = () => (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <p className="welcome-text">
            Welcome back, <span className="gradient-text">{user?.username || 'Learner'}</span>!
          </p>
          <p className="welcome-subtext">Ready to continue your learning journey?</p>
        </div>
      </header>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="dashboard-card continue-card">
            <div className="section-heading">
              <div className="heading-left">
                <BookOpen size={18} />
                <span>Continue Learning</span>
              </div>
              <button className="text-link" onClick={() => navigate('/courses')}>
                View All
                <ArrowRight size={16} />
              </button>
            </div>
            {learningTracks.map((track) => (
              <div className="learning-row" key={track.id}>
                <div className="learning-info">
                  <div>
                    <h3>{track.title}</h3>
                    <p>by {track.instructor}</p>
                  </div>
                  <span className={`level-chip level-${track.level.toLowerCase()}`}>{track.level}</span>
                </div>
                <div className="progress-row">
                  <div className="progress-label">Progress</div>
                  <div className="progress-track">
                    <div className="progress-value" style={{ width: `${track.progress}%` }} />
                  </div>
                  <div className="progress-percentage">{track.progress}%</div>
                </div>
                <div className="learning-footer">
                  <div className="next-session">
                    Next:{' '}
                    <button className="link-inline" onClick={() => navigate('/courses')}>
                      {track.next}
                    </button>
                  </div>
                  <button className="continue-btn" onClick={() => navigate('/courses')}>
                    <Play size={16} />
                    Continue
                  </button>
                </div>
              </div>
            ))}
          </section>

          <section className="dashboard-card recommendations-card">
            <div className="section-heading">
              <div>
                <div className="heading-left">
                  <Brain size={18} />
                  <span>AI-Powered Recommendations</span>
                </div>
                <p className="heading-subcopy">Based on your learning patterns and goals</p>
              </div>
            </div>
            <div className="recommendations-grid">
              {aiRecommendations.map((rec) => (
                <div className="recommendation-card" key={rec.id}>
                  <span className="match-pill">{rec.matchRate} match</span>
                  <h3>{rec.title}</h3>
                  <p>{rec.description}</p>
                  <button className="outline-btn">Explore Course</button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="dashboard-sidebar">
          <section className="dashboard-card quick-actions-card">
            <div className="section-heading">
              <div className="heading-left">
                <Sparkles size={18} />
                <span>Quick Actions</span>
              </div>
            </div>
            <div className="quick-actions-grid">
              {quickActions.map((action) => (
                <button className="quick-action" key={action.id}>
                  <div className="quick-icon">{action.icon}</div>
                  <div>
                    <p>{action.title}</p>
                    <span>{action.description}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="dashboard-card upcoming-card">
            <div className="section-heading">
              <div className="heading-left">
                <Calendar size={18} />
                <span>Upcoming Events</span>
              </div>
              <button className="text-link lime" onClick={() => navigate('/events')}>
                View All
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="upcoming-list">
              {upcomingEvents.map((eventItem) => (
                <div className="upcoming-item" key={eventItem.id}>
                  <div>
                    <h4>{eventItem.title}</h4>
                    <p>{eventItem.schedule}</p>
                    <span className="attending">{eventItem.attendees}</span>
                  </div>
                  <span className="event-tag">{eventItem.tag}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="dashboard-card groups-card">
            <div className="section-heading">
              <div className="heading-left">
                <Users size={18} />
                <span>Active Study Groups</span>
              </div>
              <button className="text-link purple" onClick={() => navigate('/roadmaps')}>
                View All
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="groups-list">
              {studyGroups.map((group) => (
                <div className="group-item" key={group.id}>
                  <div>
                    <h4>{group.title}</h4>
                    <p>{group.members}</p>
                    <span>{group.status}</span>
                  </div>
                  <span className="group-badge">{group.badge}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );

  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });

  const validateForm = (data) => {
    const errors = {};

    if (data.name && data.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!data.email) {
      4
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!data.password) {
      errors.password = 'Password is required';
    } else if (data.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    return errors;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const errors = validateForm(formData);
    if (Object.keys(errors).length === 0) {
      handleLogin(e);
    } else {
      setFormErrors(errors);
    }
  };

  const renderLoginModal = () => (
    <div className="modal-overlay">
      <div className="modal-content">
        <button onClick={() => setShowLoginModal(false)} className="modal-close">
          <X className="icon" />
        </button>

        <h2 className="modal-title">Welcome Back</h2>
        <p className="modal-subtitle">Sign in to your uStudy account to continue learning</p>

        <form className="modal-form" onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="modal-label">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              className={`form-input-full ${formErrors.email ? 'error' : ''}`}
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              required
            />
            {formErrors.email && <span className="error-message">{formErrors.email}</span>}
          </div>

          <div className="form-group">
            <label className="modal-label">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              className={`form-input-full ${formErrors.password ? 'error' : ''}`}
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              required
            />
            {formErrors.password && <span className="error-message">{formErrors.password}</span>}
          </div>

          <button type="submit" className="btn-submit">
            Sign In
          </button>

          <p className="modal-footer-text">
            Don't have an account? <button type="button" className="link-btn">Sign up here</button>
          </p>
        </form>
      </div>
    </div>
  );

  return (
    <div className={`app-container ${user ? 'dashboard-mode' : ''}`}>
      {user ? (
        renderDashboard()
      ) : (
        <>
          {/* Hero Section */}
          <section className="hero-section">
            <div className="badge">
              <Sparkles className="badge-icon" />
              <span className="badge-text">Next-Gen Learning Platform</span>
            </div>

            <h1 className="hero-title">
              <span className="text-cyan">Master</span>{' '}
              <span className="text-purple">Any</span>{' '}
              <span className="text-lime">Subject</span>
              <br />
              <span className="text-white">With AI-Powered Learning</span>
            </h1>

            <p className="hero-subtitle">
              Join the future of education with <span className="text-cyan-bold">uStudy</span> - where artificial intelligence meets
              collaborative learning. Connect, learn, and achieve your goals faster than ever before.
            </p>

            <div className="hero-buttons">
              <button className="btn-primary" onClick={() => setShowLoginModal(true)}>
                Start Learning Free
              </button>
              <button className="btn-secondary" onClick={() => setShowLoginModal(true)}>
                See How It Works
              </button>
            </div>
          </section>

          {/* Hero Image */}
          <section className="hero-image-section">
            <div className="image-container">
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=600&fit=crop"
                alt="Students collaborating"
                className="hero-image"
              />
            </div>
          </section>

          {/* Stats Section */}
          <section className="stats-section">
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-icon-wrapper">
                  <Users className="stat-icon" />
                </div>
                <div className="stat-number">50K+</div>
                <div className="stat-label">Active Learners</div>
              </div>
              <div className="stat-item">
                <div className="stat-icon-wrapper">
                  <Target className="stat-icon" />
                </div>
                <div className="stat-number">10K+</div>
                <div className="stat-label">Study Groups</div>
              </div>
              <div className="stat-item">
                <div className="stat-icon-wrapper">
                  <Globe className="stat-icon" />
                </div>
                <div className="stat-number">500+</div>
                <div className="stat-label">Universities</div>
              </div>
              <div className="stat-item">
                <div className="stat-icon-wrapper">
                  <TrendingUp className="stat-icon" />
                </div>
                <div className="stat-number">95%</div>
                <div className="stat-label">Success Rate</div>
              </div>
            </div>
          </section>

          {/* Revolutionizing Education */}
          <section className="features-section">
            <h2 className="section-title">
              <span className="text-purple">Revolutionizing</span> Education
            </h2>
            <p className="section-subtitle">
              Experience the next generation of learning with cutting-edge AI technology and collaborative features.
            </p>

            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon cyan">
                  <MessageSquare className="icon-lg" />
                </div>
                <h3 className="feature-title">Smart Community Forum</h3>
                <p className="feature-description">Connect with learners worldwide in AI-moderated discussions with Reddit-style voting.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon purple">
                  <Brain className="icon-lg" />
                </div>
                <h3 className="feature-title">AI Learning Roadmaps</h3>
                <p className="feature-description">Get personalized study paths powered by machine learning algorithms.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon lime">
                  <Users className="icon-lg" />
                </div>
                <h3 className="feature-title">Smart Study Matching</h3>
                <p className="feature-description">Find perfect study partners with Tinder-style swipe matching.</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon pink">
                  <Calendar className="icon-lg" />
                </div>
                <h3 className="feature-title">Synchronized Events</h3>
                <p className="feature-description">Never miss a study session with smart calendar integration.</p>
              </div>
            </div>
          </section>

          {/* Testimonials */}
          <section className="testimonials-section">
            <h2 className="section-title">
              Loved by <span className="text-cyan">Students</span> & <span className="text-purple">Educators</span>
            </h2>
            <p className="section-subtitle">See what our community has to say about their learning journey</p>

            <div className="testimonials-grid">
              <div className="testimonial-card">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="star">★</span>
                  ))}
                </div>
                <p className="testimonial-text">
                  "uStudy's AI roadmap helped me master machine learning in half the time. The study group matching is incredible!"
                </p>
                <div className="testimonial-author">
                  <div className="avatar cyan-gradient">SJ</div>
                  <div className="author-info">
                    <div className="author-name">Sarah Johnson</div>
                    <div className="author-role">Computer Science Student</div>
                    <div className="author-school">MIT</div>
                  </div>
                </div>
              </div>

              <div className="testimonial-card">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="star">★</span>
                  ))}
                </div>
                <p className="testimonial-text">
                  "As an instructor, I love how uStudy facilitates meaningful peer-to-peer learning. My students are more engaged than ever."
                </p>
                <div className="testimonial-author">
                  <div className="avatar purple-gradient">DMC</div>
                  <div className="author-info">
                    <div className="author-name">Dr. Michael Chen</div>
                    <div className="author-role">Professor</div>
                    <div className="author-school">Stanford University</div>
                  </div>
                </div>
              </div>

              <div className="testimonial-card">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="star">★</span>
                  ))}
                </div>
                <p className="testimonial-text">
                  "Found my perfect study group through the app. We've been collaborating for 6 months and all improved our grades!"
                </p>
                <div className="testimonial-author">
                  <div className="avatar lime-gradient">AR</div>
                  <div className="author-info">
                    <div className="author-name">Alex Rodriguez</div>
                    <div className="author-role">Data Science Student</div>
                    <div className="author-school">UC Berkeley</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="cta-section">
            <h2 className="section-title">
              Ready to <span className="text-cyan">Transform</span> Your <span className="text-lime">Learning</span>?
            </h2>
            <p className="section-subtitle-large">Join thousands of students and educators already using uStudy</p>

            <form className="signup-form-container" id="signup" onSubmit={handleSignup}>
              <h3 className="form-title">Create Your Free Account</h3>
              <p className="form-subtitle">Start your AI-powered learning journey today</p>

              <div className="form-row">
                <div className="form-field-wrapper">
                  <label className="form-field-label">Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    className="form-input"
                    required
                    minLength={2}
                  />
                </div>
                <div className="form-field-wrapper">
                  <label className="form-field-label">Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-field-wrapper">
                <label className="form-field-label">Password</label>
                <input
                  type="password"
                  placeholder="Create a strong password"
                  className="form-input-full"
                  required
                  minLength={6}
                />
              </div>

              <div className="form-group">
                <p className="form-label">I am a...</p>
                <div className="button-group">
                  <button
                    type="button"
                    className={`toggle-btn ${isStudent ? 'active' : ''}`}
                    onClick={() => handleToggleUserType('student')}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${!isStudent ? 'active' : ''}`}
                    onClick={() => handleToggleUserType('instructor')}
                  >
                    Instructor
                  </button>
                </div>
              </div>

              <div className="form-group">
                <p className="form-label-small">
                  {isStudent ? 'Upload Student Card' : 'Upload Professor Card'}
                  <span className="text-muted"> (Required for verification)</span>
                </p>
                <div className="upload-area">
                  <Upload className="upload-icon" />
                  <p className="upload-text">
                    Click to upload your {isStudent ? 'student card' : 'professor card'}
                  </p>
                  <p className="upload-hint">PNG, JPG up to 10MB</p>
                </div>
              </div>

              <button type="submit" className="btn-submit">
                <Sparkles className="btn-icon" />
                {isStudent ? 'Start Learning with uStudy' : 'Start Teaching with uStudy'}
              </button>

              <p className="form-terms">
                By signing up, you agree to our Terms of Service and Privacy Policy
              </p>
            </form>
          </section>
          {/* Everything You Need */}
          <section className="checklist-section">
            <h2 className="section-title">
              Everything You Need to <span className="text-cyan">Succeed</span>
            </h2>

            <div className="checklist-grid">
              <div className="checklist-item">
                <div className="check-icon">&#10003;</div>
                <span>AI-powered personalized learning paths</span>
              </div>
              <div className="checklist-item">
                <div className="check-icon">&#10003;</div>
                <span>Smart study group matching</span>
              </div>
              <div className="checklist-item">
                <div className="check-icon">&#10003;</div>
                <span>Real-time collaboration tools</span>
              </div>
              <div className="checklist-item">
                <div className="check-icon">&#10003;</div>
                <span>Progress tracking and analytics</span>
              </div>
              <div className="checklist-item">
                <div className="check-icon">&#10003;</div>
                <span>Expert community support</span>
              </div>
              <div className="checklist-item">
                <div className="check-icon">&#10003;</div>
                <span>Mobile-responsive design</span>
              </div>
              <div className="checklist-item">
                <div className="check-icon">&#10003;</div>
                <span>Secure and private platform</span>
              </div>
              <div className="checklist-item">
                <div className="check-icon">&#10003;</div>
                <span>24/7 AI learning assistant</span>
              </div>
            </div>
          </section>



          {/* Login Modal */}
          {showLoginModal && renderLoginModal()}
        </>
      )}
    </div>
  );
}