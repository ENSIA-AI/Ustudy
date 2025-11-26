import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Events.css";

const INITIAL_EVENTS = [
  {
    id: 1,
    title: "Web Development Bootcamp",
    organizer: "Web Developers Society",
    date: "Mon, Nov 25, 2024",
    time: "10:00 AM",
    description: "Learn modern web development with React, TypeScript, and Tailwind CSS. Hands-on coding sessions and real-world projects.",
    location: "Tech Hub, Building A, Room 301",
    locationType: "in-person",
    eventType: "Bootcamp",
    tags: ["Web Dev", "React", "TypeScript"],
    attending: 28,
    capacity: 30,
    isPast: true,
    externalLink: ""
  },
  {
    id: 2,
    title: "Data Science Meetup",
    organizer: "Data Science Club",
    date: "Thu, Nov 28, 2024",
    time: "6:30 PM",
    description: "Monthly meetup for data science enthusiasts. Network with peers and share projects.",
    location: "Hybrid: Room 205 & Discord",
    locationType: "hybrid",
    eventType: "Meetup",
    tags: ["Data Science", "Networking", "Analytics"],
    attending: 15,
    capacity: 40,
    isPast: true,
    externalLink: ""
  },
  {
    id: 3,
    title: "AI Workshop: Deep Learning",
    organizer: "AI Research Club",
    date: "Sun, Dec 1, 2024",
    time: "2:00 PM",
    description: "Join us for an intensive workshop covering the fundamentals of deep learning, neural networks, and practical applications.",
    location: "Online via Zoom",
    locationType: "online",
    eventType: "Workshop",
    tags: ["AI", "Deep Learning", "Workshop"],
    attending: 32,
    capacity: 50,
    isPast: true,
    externalLink: ""
  }
];

export default function Events() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [viewMode, setViewMode] = useState("grid");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [events, setEvents] = useState([]);

  // Load events from localStorage on mount
  useEffect(() => {
    const storedEvents = localStorage.getItem("events");
    if (storedEvents) {
      setEvents(JSON.parse(storedEvents));
    } else {
      // Initialize with sample events
      localStorage.setItem("events", JSON.stringify(INITIAL_EVENTS));
      setEvents(INITIAL_EVENTS);
    }
  }, []);

  // Save events to localStorage whenever they change
  useEffect(() => {
    if (events.length > 0) {
      localStorage.setItem("events", JSON.stringify(events));
    }
  }, [events]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    locationType: "Online",
    location: "",
    category: "",
    capacity: "50",
    organizer: "",
    tags: "",
    externalLink: ""
  });

  const upcomingEvents = events.filter(e => !e.isPast);
  const pastEvents = events.filter(e => e.isPast);
  const displayedEvents = activeTab === "upcoming" ? upcomingEvents : pastEvents;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      const dateObj = new Date(formData.date);
      const formattedDate = isNaN(dateObj.getTime()) 
        ? formData.date 
        : dateObj.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
      
      const newEvent = {
        id: Date.now(),
        title: formData.title,
        organizer: formData.organizer,
        date: formattedDate,
        time: formData.time,
        description: formData.description,
        location: formData.location,
        locationType: formData.locationType.toLowerCase().replace(/\s+/g, '-'),
        eventType: formData.category,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(t => t) : [],
        attending: 0,
        capacity: parseInt(formData.capacity) || 50,
        isPast: !isNaN(dateObj.getTime()) && dateObj < new Date(),
        externalLink: formData.externalLink || ""
      };
      
      setEvents(prev => [...prev, newEvent]);
      setIsModalOpen(false);
      // Reset form
      setFormData({
        title: "",
        description: "",
        date: "",
        time: "",
        locationType: "Online",
        location: "",
        category: "",
        capacity: "50",
        organizer: "",
        tags: "",
        externalLink: ""
      });
    } catch (error) {
      console.error("Error creating event:", error);
      alert("There was an error creating the event. Please try again.");
    }
  };

  const handleDelete = (eventId) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      setEvents(prev => prev.filter(e => e.id !== eventId));
    }
  };

  const handleViewEvent = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  const getEventTypeColor = (type) => {
    const colors = {
      "Bootcamp": "#14b8a6",
      "Meetup": "#10b981",
      "Workshop": "#8b5cf6"
    };
    return colors[type] || "#3b82f6";
  };

  const getLocationTypeColor = (type) => {
    const colors = {
      "in-person": "#8b5cf6",
      "hybrid": "#10b981",
      "online": "#3b82f6"
    };
    return colors[type] || "#6b7280";
  };

  return (
    <div className="events-container">
      {/* MAIN HEADER */}
      <div className="events-main-header">
        <h1 className="events-main-title">
          <span className="gradient-title-purple-blue">Events & Workshops</span>
        </h1>
        <p className="events-main-subtitle">
          Discover, create, and manage learning events, workshops, and study sessions.
        </p>
      </div>

      {/* MAIN CONTENT CARD */}
      <div className="events-main-card">
        {/* CARD HEADER */}
        <div className="events-card-header">
          <div>
            <h2 className="events-section-title">
              <span className="gradient-title-blue-green">Events Management</span>
            </h2>
            <p className="events-section-subtitle">
              Create, manage, and discover learning events and workshops.
            </p>
          </div>
          <button 
            className="create-event-btn"
            onClick={() => setIsModalOpen(true)}
          >
            <span className="plus-icon">+</span> Create Event
          </button>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="search-filters-section">
          <div className="search-input-wrapper">
            <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM18 18l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
              placeholder="Search events by title, organizer, or tags..."
            />
          </div>

          <div className="filters-row">
            <select className="filter-select">
              <option>All Categories</option>
            </select>
            <select className="filter-select">
              <option>All Locations</option>
            </select>
            <select className="filter-select">
              <option>Date (Soonest)</option>
            </select>
            <div className="view-toggle">
              <button 
                className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                onClick={() => setViewMode("grid")}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="11" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="1" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="11" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </button>
              <button 
                className={`view-toggle-btn ${viewMode === "list" ? "active" : ""}`}
                onClick={() => setViewMode("list")}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="1" y="1" width="16" height="3" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="1" y="7" width="16" height="3" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="1" y="13" width="16" height="3" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* EVENT TYPE TABS */}
        <div className="event-tabs">
          <button 
            className={`event-tab ${activeTab === "upcoming" ? "active" : ""}`}
            onClick={() => setActiveTab("upcoming")}
          >
            <svg className="tab-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="2" y="2" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M2 6h14M6 2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            Upcoming ({upcomingEvents.length})
          </button>
          <button 
            className={`event-tab ${activeTab === "past" ? "active" : ""}`}
            onClick={() => setActiveTab("past")}
          >
            <svg className="tab-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M9 5v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            Past ({pastEvents.length})
          </button>
        </div>

        {/* EVENTS DISPLAY */}
        {displayedEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                <rect x="10" y="10" width="60" height="60" rx="4" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4"/>
                <path d="M10 25h60M25 10v60" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h3 className="empty-title">No upcoming events found</h3>
            <p className="empty-text">Try adjusting your filters or create a new event</p>
          </div>
        ) : (
          <>
            <div className={`events-grid ${viewMode === "list" ? "list-view" : ""}`}>
              {displayedEvents.map(event => (
                <div key={event.id} className="event-card">
                  <div className="event-card-header">
                    <div className="event-title-section">
                      <h3 className="event-title">{event.title}</h3>
                      <p className="event-organizer">by {event.organizer}</p>
                    </div>
                    <div className="event-actions">
                      <button 
                        className="action-btn"
                        onClick={() => handleViewEvent(event.id)}
                        title="View Event"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M8 3C5.5 3 3.5 5 3.5 7.5c0 2.5 4.5 5.5 4.5 5.5s4.5-3 4.5-5.5C12.5 5 10.5 3 8 3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="8" cy="7.5" r="1.5" fill="currentColor"/>
                        </svg>
                      </button>
                      <button 
                        className="action-btn"
                        onClick={() => handleViewEvent(event.id)}
                        title="Edit Event"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M11.5 2.5l2 2-8 8-3-3 8-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M9.5 2.5h3v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                      <button 
                        className="action-btn"
                        onClick={() => handleDelete(event.id)}
                        title="Delete Event"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M2 4h12M6 4V2.5a1.5 1.5 0 0 1 1.5-1.5h1a1.5 1.5 0 0 1 1.5 1.5V4m2 0v9a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 4 13V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="event-details">
                    <div className="event-date-time">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <rect x="2" y="3" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M2 6h12M5 2v4M11 2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      <span>{event.date}</span>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{marginLeft: "12px"}}>
                        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M8 4v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      <span>{event.time}</span>
                    </div>
                    <p className="event-description">{event.description}</p>
                    <div className="event-location">
                      {event.locationType === "in-person" && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M8 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M8 2C5.5 2 3.5 4 3.5 6.5c0 3.5 4.5 7.5 4.5 7.5s4.5-4 4.5-7.5C12.5 4 10.5 2 8 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                      {event.locationType === "hybrid" && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M4 8h8M8 4v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      )}
                      {event.locationType === "online" && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <rect x="2" y="5" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M5 5l3-2 3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                      <span>{event.location}</span>
                    </div>
                    <div className="event-tags-row">
                      <span 
                        className="event-type-tag"
                        style={{ backgroundColor: getEventTypeColor(event.eventType) }}
                      >
                        {event.eventType}
                      </span>
                      <span 
                        className="location-type-tag"
                        style={{ backgroundColor: getLocationTypeColor(event.locationType) }}
                      >
                        {event.locationType}
                      </span>
                    </div>
                    <div className="event-hashtags">
                      {event.tags.map((tag, idx) => (
                        <span key={idx} className="hashtag">#{tag}</span>
                      ))}
                    </div>
                    <div className="event-footer">
                      <div className="event-attendance">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M3.5 13.5c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                        <span>{event.attending}/{event.capacity} attending</span>
                      </div>
                      <button 
                        className="visit-event-btn"
                        onClick={() => handleViewEvent(event.id)}
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M6 3h7v7M13 3l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Visit Event Page
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="events-footer">
              <p>Showing {displayedEvents.length} of {displayedEvents.length} events</p>
            </div>
          </>
        )}
      </div>

      {/* CREATE EVENT MODAL */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create New Event</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <p className="modal-instruction">
              Fill in the details to create a new event. All fields marked with * are required.
            </p>
            <form className="event-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">
                  Event Title <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="e.g., AI Workshop: Deep Learning Fundamentals"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Description <span className="required">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="form-textarea"
                  placeholder="Describe the event..."
                  rows="4"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Date <span className="required">*</span>
                  </label>
                  <div className="form-input-wrapper">
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className="form-input"
                      required
                    />
                    <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <rect x="2" y="3" width="16" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M2 7h16M5 3v4M15 3v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Time <span className="required">*</span>
                  </label>
                  <div className="form-input-wrapper">
                    <input
                      type="time"
                      name="time"
                      value={formData.time}
                      onChange={handleInputChange}
                      className="form-input"
                      required
                    />
                    <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M10 5v5l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">
                  Location Type <span className="required">*</span>
                </label>
                <select
                  name="locationType"
                  value={formData.locationType}
                  onChange={handleInputChange}
                  className="form-select"
                  required
                >
                  <option>Online</option>
                  <option>In-Person</option>
                  <option>Hybrid</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">
                  Location <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="e.g., Zoom link or Room 301"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Category <span className="required">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="form-select"
                  required
                >
                  <option value="">Select category</option>
                  <option>Workshop</option>
                  <option>Bootcamp</option>
                  <option>Meetup</option>
                  <option>Seminar</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">
                  Capacity <span className="required">*</span>
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Organizer Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="organizer"
                  value={formData.organizer}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="e.g., AI Research Club"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma-separated)</label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="e.g., AI, Deep Learning, Workshop"
                />
              </div>
              <div className="form-group">
                <label className="form-label">External Link (optional)</label>
                <input
                  type="url"
                  name="externalLink"
                  value={formData.externalLink}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="#"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="form-cancel-btn" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="form-submit-btn">
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}