import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './ProfilePage.css';

const TABS = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'academic', label: 'Academic', icon: '🎓' },
  { id: 'settings', label: 'Settings', icon: '⚙️' }
];


const expertise = ['Machine Learning', 'Python', 'Data Analysis', 'React'];

const achievements = ['Top Contributor', 'Study Streak: 30 days', 'Project Collaborator'];

const highlightCards = [
  { label: 'Study Streak', value: '30 days', helper: 'Current streak', theme: 'teal' },
  { label: 'Projects Completed', value: '12', helper: 'Last 6 months', theme: 'purple' },
  { label: 'Mentor Sessions', value: '8', helper: 'This semester', theme: 'blue' }
];

const initialPreferences = {
  emailNotifications: true,
  studyReminders: true,
  profileVisibility: true,
  studyGroupMatching: true
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [preferences, setPreferences] = useState(initialPreferences);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: 'Alex Chen',
    email: 'kbpokybvkf@gmail.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    country: 'United States',
    userType: 'Student',
    bio: 'Passionate computer science student with a focus on machine learning and artificial intelligence. Love collaborating on challenging projects and helping others learn.'
  });
  const [academicData, setAcademicData] = useState({
    university: 'University of California, Berkeley',
    major: 'Computer Science',
    graduationYear: '2025'
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [academicErrors, setAcademicErrors] = useState({});

  const completion = useMemo(() => 85, []);

  const togglePreference = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      // Use logout from AuthContext
      logout();
      navigate('/');
    }
  };

  const validateProfile = () => {
    const errors = {};
    
    if (!profileData.fullName || profileData.fullName.trim().length < 2) {
      errors.fullName = 'Name must be at least 2 characters';
    }
    
    if (!profileData.email) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (profileData.phone && !/^[\d\s\-+()]+$/.test(profileData.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }
    
    if (!profileData.location || profileData.location.trim().length < 2) {
      errors.location = 'Location must be at least 2 characters';
    }
    
    if (!profileData.country || profileData.country.trim().length < 2) {
      errors.country = 'Country must be at least 2 characters';
    }
    
    return errors;
  };

  const validateAcademic = () => {
    const errors = {};
    
    if (!academicData.university || academicData.university.trim().length < 2) {
      errors.university = 'University name must be at least 2 characters';
    }
    
    if (!academicData.major || academicData.major.trim().length < 2) {
      errors.major = 'Major must be at least 2 characters';
    }
    
    if (!academicData.graduationYear) {
      errors.graduationYear = 'Graduation year is required';
    } else if (!/^\d{4}$/.test(academicData.graduationYear)) {
      errors.graduationYear = 'Please enter a valid 4-digit year';
    }
    
    return errors;
  };

  const handleEditProfile = () => {
    if (isEditing) {
      // Validate before closing
      const profileErrs = validateProfile();
      const academicErrs = validateAcademic();
      
      if (Object.keys(profileErrs).length > 0 || Object.keys(academicErrs).length > 0) {
        setProfileErrors(profileErrs);
        setAcademicErrors(academicErrs);
        return;
      }
    }
    setIsEditing(!isEditing);
    setProfileErrors({});
    setAcademicErrors({});
  };

  const handleSaveProfile = () => {
    const profileErrs = validateProfile();
    const academicErrs = validateAcademic();
    
    if (Object.keys(profileErrs).length > 0 || Object.keys(academicErrs).length > 0) {
      setProfileErrors(profileErrs);
      setAcademicErrors(academicErrs);
      return;
    }
    
    // Save to localStorage or API here
    setIsEditing(false);
    setProfileErrors({});
    setAcademicErrors({});
    alert('Profile updated successfully!');
  };

  const handleProfileChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
    if (profileErrors[field]) {
      setProfileErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleAcademicChange = (field, value) => {
    setAcademicData(prev => ({ ...prev, [field]: value }));
    if (academicErrors[field]) {
      setAcademicErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const renderHighlights = () => (
    <div className="highlight-grid">
      {highlightCards.map((card) => (
        <div key={card.label} className={`highlight-card ${card.theme}`}>
          <p className="highlight-helper">{card.helper}</p>
          <strong>{card.value}</strong>
          <span>{card.label}</span>
        </div>
      ))}
    </div>
  );

  const renderProfileTab = () => (
    <>
      <section className="profile-panel">
        <div className="identity-block">
          <div className="identity-left">
            <div className="avatar-circle">AC</div>
            <div>
              <h2>Alex Chen</h2>
              <div className="profile-tags">
                <span className="tag student">Student</span>
                <span className="tag joined">Joined September 2023</span>
              </div>
            </div>
          </div>
          <div className="identity-progress">
            <div className="progress-ring">
              <span>{completion}%</span>
            </div>
            <p>Complete</p>
          </div>
          <div className="action-buttons">
            {isEditing ? (
              <>
                <button className="btn ghost" type="button" onClick={handleSaveProfile}>
                  Save Changes
                </button>
                <button className="btn danger" type="button" onClick={handleEditProfile}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button className="btn ghost" type="button" onClick={handleEditProfile}>
                  Edit Profile
                </button>
                <button className="btn danger" type="button" onClick={handleLogout}>
                  Log Out
                </button>
              </>
            )}
          </div>
        </div>

        <div className="form-grid">
          <div className="form-column">
            <div className="form-field">
              <label htmlFor="fullName">Full Name</label>
              <input 
                id="fullName" 
                value={profileData.fullName} 
                onChange={(e) => handleProfileChange('fullName', e.target.value)}
                readOnly={!isEditing}
                className={`profile-input ${profileErrors.fullName ? 'error' : ''}`}
              />
              {profileErrors.fullName && <span className="error-message">{profileErrors.fullName}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input 
                id="email" 
                type="email"
                value={profileData.email} 
                onChange={(e) => handleProfileChange('email', e.target.value)}
                readOnly={!isEditing}
                className={`profile-input ${profileErrors.email ? 'error' : ''}`}
              />
              {profileErrors.email && <span className="error-message">{profileErrors.email}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="phone">Phone</label>
              <input 
                id="phone" 
                value={profileData.phone} 
                onChange={(e) => handleProfileChange('phone', e.target.value)}
                readOnly={!isEditing}
                className={`profile-input ${profileErrors.phone ? 'error' : ''}`}
              />
              {profileErrors.phone && <span className="error-message">{profileErrors.phone}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="location">Location</label>
              <input 
                id="location" 
                value={profileData.location} 
                onChange={(e) => handleProfileChange('location', e.target.value)}
                readOnly={!isEditing}
                className={`profile-input ${profileErrors.location ? 'error' : ''}`}
              />
              {profileErrors.location && <span className="error-message">{profileErrors.location}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="country">Country</label>
              <input 
                id="country" 
                value={profileData.country} 
                onChange={(e) => handleProfileChange('country', e.target.value)}
                readOnly={!isEditing}
                className={`profile-input ${profileErrors.country ? 'error' : ''}`}
              />
              {profileErrors.country && <span className="error-message">{profileErrors.country}</span>}
            </div>
          </div>
          <div className="form-column">
            <div className="form-field">
              <label htmlFor="userType">User Type</label>
              <input 
                id="userType" 
                value={profileData.userType} 
                onChange={(e) => handleProfileChange('userType', e.target.value)}
                readOnly={!isEditing}
                className="profile-input" 
              />
            </div>
            <div className="form-field">
              <label htmlFor="bio">Bio</label>
              <textarea 
                id="bio" 
                value={profileData.bio} 
                onChange={(e) => handleProfileChange('bio', e.target.value)}
                readOnly={!isEditing}
                rows={5} 
                className="profile-textarea" 
              />
            </div>
          </div>
        </div>
      </section>

      {renderHighlights()}
    </>
  );

  const renderAcademicTab = () => (
    <section className="profile-panel">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Academic Information</p>
          <h3>Manage your educational background and expertise</h3>
        </div>
      </header>
      <div className="form-grid">
        <div className="form-column">
          <div className="form-field">
            <label>University</label>
            <input 
              type="text"
              value={academicData.university} 
              onChange={(e) => handleAcademicChange('university', e.target.value)}
              readOnly={!isEditing}
              className={`profile-input ${academicErrors.university ? 'error' : ''}`}
            />
            {academicErrors.university && <span className="error-message">{academicErrors.university}</span>}
          </div>
          <div className="form-field">
            <label>Major</label>
            <input 
              type="text"
              value={academicData.major} 
              onChange={(e) => handleAcademicChange('major', e.target.value)}
              readOnly={!isEditing}
              className={`profile-input ${academicErrors.major ? 'error' : ''}`}
            />
            {academicErrors.major && <span className="error-message">{academicErrors.major}</span>}
          </div>
        </div>
        <div className="form-column">
          <div className="form-field">
            <label>Graduation Year</label>
            <input 
              type="text"
              value={academicData.graduationYear} 
              onChange={(e) => handleAcademicChange('graduationYear', e.target.value)}
              readOnly={!isEditing}
              className={`profile-input ${academicErrors.graduationYear ? 'error' : ''}`}
            />
            {academicErrors.graduationYear && <span className="error-message">{academicErrors.graduationYear}</span>}
          </div>
          <div className="form-field">
            <label>Areas of Expertise</label>
            <div className="chip-row">
              {expertise.map((skill, idx) => (
                <span key={skill} className={`chip expertise-${idx % 4}`}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div className="form-field">
            <label>Achievements</label>
            <div className="chip-row achievements">
              {achievements.map((item) => (
                <span key={item} className="achievement-chip">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  const renderSettingsTab = () => (
    <section className="profile-panel settings">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Privacy & Notifications</p>
          <h3>Manage your privacy settings and notification preferences</h3>
        </div>
      </header>

      <div className="settings-list">
        <div className="settings-row">
          <div>
            <h4>Email Notifications</h4>
            <p>Receive email updates about your courses and messages</p>
          </div>
          <button
            className={`toggle ${preferences.emailNotifications ? 'active' : ''}`}
            type="button"
            onClick={() => togglePreference('emailNotifications')}
          >
            <span />
          </button>
        </div>
        <div className="settings-row">
          <div>
            <h4>Study Reminders</h4>
            <p>Get reminders about your study sessions and deadlines</p>
          </div>
          <button
            className={`toggle ${preferences.studyReminders ? 'active' : ''}`}
            type="button"
            onClick={() => togglePreference('studyReminders')}
          >
            <span />
          </button>
        </div>
        <div className="settings-row">
          <div>
            <h4>Profile Visibility</h4>
            <p>Make your profile visible to other users for collaboration</p>
          </div>
          <button
            className={`toggle ${preferences.profileVisibility ? 'active' : ''}`}
            type="button"
            onClick={() => togglePreference('profileVisibility')}
          >
            <span />
          </button>
        </div>
        <div className="settings-row">
          <div>
            <h4>Study Group Matching</h4>
            <p>Allow the system to suggest you for study groups</p>
          </div>
          <button
            className={`toggle ${preferences.studyGroupMatching ? 'active' : ''}`}
            type="button"
            onClick={() => togglePreference('studyGroupMatching')}
          >
            <span />
          </button>
        </div>
      </div>
    </section>
  );

  const tabContent = {
    profile: renderProfileTab(),
    academic: renderAcademicTab(),
    settings: renderSettingsTab()
  };

  return (
    <div className="profile-page-wrapper">
      <div className="profile-shell">
        <header className="profile-hero">
          <div>
            <p className="eyebrow">Manage your account and preferences</p>
            <h1>Profile</h1>
          </div>
        </header>

        <div className="tab-bar">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon" aria-hidden="true">
                {tab.icon}
              </span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="tab-panel">{tabContent[activeTab]}</div>
      </div>
    </div>
  );
}

