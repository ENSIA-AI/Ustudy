import React, { useMemo, useState, useEffect } from 'react';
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
  const { user, logout, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [preferences, setPreferences] = useState(initialPreferences);
  const [isEditing, setIsEditing] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // { type: 'success' | 'error', message: string }
  const [profileData, setProfileData] = useState({
    fullName: user?.fullname || user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    country: user?.country || '',
    userType: user?.userType || user?.USER_TYPE || 'Student',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    avatarFile: null
  });

  // Synchronize profileData when user object changes (e.g., after login/loading)
  useEffect(() => {
    if (user) {
      setProfileData(prev => ({
        ...prev,
        fullName: user.fullname || user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        country: user.country || '',
        userType: user.userType || user.USER_TYPE || 'Student',
        bio: user.bio || '',
        avatar: user.avatar || ''
      }));
    }
  }, [user]);

  const [profileErrors, setProfileErrors] = useState({});

  const togglePreference = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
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
    if (profileData.location && profileData.location.trim().length < 2) {
      errors.location = 'Location must be at least 2 characters';
    }
    if (profileData.country && profileData.country.trim().length < 2) {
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

  const handleSaveProfile = async () => {
    const profileErrs = validateProfile();
    if (Object.keys(profileErrs).length > 0) {
      setProfileErrors(profileErrs);
      return;
    }

    try {
      setSaveStatus(null);
      const formData = new FormData();
      formData.append('fullname', profileData.fullName);
      formData.append('phone', profileData.phone);
      formData.append('location', profileData.location);
      formData.append('country', profileData.country);
      formData.append('bio', profileData.bio);

      // Add avatar file if it exists
      if (profileData.avatarFile) {
        formData.append('avatar', profileData.avatarFile);
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/users/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: formData
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update profile');
      }

      const data = await response.json();

      // Update local state and global context
      if (data.user) {
        updateUser(data.user);
      }

      setProfileData(prev => ({
        ...prev,
        avatarFile: null
      }));

      setIsEditing(false);
      setProfileErrors({});
      setSaveStatus({ type: 'success', message: 'Profile updated successfully!' });

      // Clear success message after 3 seconds
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      console.error('Failed to update profile:', err);
      setSaveStatus({ type: 'error', message: err.message || 'Failed to update profile' });
    }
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
                  // Create a preview URL for the image
                  const previewUrl = URL.createObjectURL(file);
                  setProfileData(prev => ({
                    ...prev,
                    avatar: previewUrl,
                    avatarFile: file // Store the file for upload
                  }));
                }
              }}
            />
            <div>
              <h2>{profileData.fullName}</h2>
            </div>
          </div>

          <div className="action-buttons">
            {saveStatus && (
              <div className={`save-status ${saveStatus.type}`}>
                {saveStatus.message}
              </div>
            )}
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
                readOnly={true}
                className="profile-input"
                style={{ cursor: 'not-allowed', opacity: 0.7 }}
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

