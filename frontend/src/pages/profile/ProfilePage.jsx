import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './ProfilePage.css';

const TABS = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'settings', label: 'Settings', icon: '⚙️' }
];

const initialPreferences = {
  emailNotifications: true,
  studyGroupMatching: true
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, updateAvatar } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [preferences, setPreferences] = useState(initialPreferences);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: user?.fullname || user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    country: user?.country || '',
    userType: user?.userType || user?.USER_TYPE || 'Student',
    bio: user?.bio || '',
    avatar: user?.avatar || ''
  });
  const [profileErrors, setProfileErrors] = useState({});

  const togglePreference = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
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

  const handleEditProfile = () => {
    if (isEditing) {
      const profileErrs = validateProfile();
      if (Object.keys(profileErrs).length > 0) {
        setProfileErrors(profileErrs);
        return;
      }
    }
    setIsEditing(!isEditing);
    setProfileErrors({});
  };

  const handleSaveProfile = () => {
    const profileErrs = validateProfile();
    if (Object.keys(profileErrs).length > 0) {
      setProfileErrors(profileErrs);
      return;
    }
    setIsEditing(false);
    setProfileErrors({});
    alert('Profile updated successfully!');
  };

  const handleProfileChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
    if (profileErrors[field]) {
      setProfileErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const renderProfileTab = () => (
    <>
      <section className="profile-panel">
        <div className="identity-block">
          <div className="identity-left">
            <div className="avatar-circle" onClick={() => isEditing && document.getElementById('avatar-upload').click()} style={{ cursor: isEditing ? 'pointer' : 'default', position: 'relative' }}>
              {profileData.avatar ? (
                <img src={profileData.avatar} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                "AC"
              )}
              {isEditing && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.8rem' }}>
                  Edit
                </div>
              )}
            </div>
            <input
              type="file"
              id="avatar-upload"
              style={{ display: 'none' }}
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = async () => {
                    try {
                      const newAvatar = reader.result;
                      await updateAvatar(newAvatar);
                      setProfileData(prev => ({ ...prev, avatar: newAvatar }));
                    } catch (err) {
                      console.error("Failed to update avatar", err);
                      alert("Failed to update profile picture");
                    }
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
            <div>
              <h2>{profileData.fullName}</h2>
            </div>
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
    </>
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

