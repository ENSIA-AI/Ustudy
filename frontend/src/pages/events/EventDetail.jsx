import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./EventDetail.css";

export default function EventDetail() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      // Get events from localStorage
      const events = JSON.parse(localStorage.getItem("events") || "[]");
      const foundEvent = events.find(e => {
        // Handle both string and number IDs
        const eventIdNum = typeof e.id === 'string' ? parseInt(e.id) : e.id;
        return eventIdNum === parseInt(eventId);
      });
      
      if (foundEvent) {
        setEvent(foundEvent);
      }
    } catch (error) {
      console.error("Error loading event:", error);
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      const events = JSON.parse(localStorage.getItem("events") || "[]");
      const updatedEvents = events.filter(e => {
        // Handle both string and number IDs
        const eventIdNum = typeof e.id === 'string' ? parseInt(e.id) : e.id;
        const paramIdNum = parseInt(eventId);
        return eventIdNum !== paramIdNum;
      });
      localStorage.setItem("events", JSON.stringify(updatedEvents));
      navigate("/events");
    }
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

  if (isLoading) {
    return (
      <div className="event-detail-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="event-detail-container">
        <div className="not-found">
          <h2>Event not found</h2>
          <button className="back-btn" onClick={() => navigate("/events")}>
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="event-detail-container">
      <button className="back-button" onClick={() => navigate("/events")}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M12 4l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Back to Events
      </button>

      <div className="event-detail-card">
        <div className="event-detail-header">
          <div className="event-detail-title-section">
            <h1 className="event-detail-title">{event.title}</h1>
            <p className="event-detail-organizer">by {event.organizer}</p>
          </div>
          <div className="event-detail-actions">
            <button className="detail-action-btn delete" onClick={handleDelete}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M2 4h12M6 4V2.5a1.5 1.5 0 0 1 1.5-1.5h1a1.5 1.5 0 0 1 1.5 1.5V4m2 0v9a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 4 13V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Delete Event
            </button>
          </div>
        </div>

        <div className="event-detail-content">
          <div className="event-detail-info">
            <div className="info-item">
              <div className="info-label">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect x="2" y="3" width="16" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M2 7h16M5 2v4M15 2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Date & Time
              </div>
              <div className="info-value">
                {event.date || "Date not set"} {event.time ? `at ${event.time}` : ""}
              </div>
            </div>

            <div className="info-item">
              <div className="info-label">
                {event.locationType === "in-person" && (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M10 2C5.5 2 3.5 4 3.5 6.5c0 3.5 6.5 9.5 6.5 9.5s6.5-6 6.5-9.5C16.5 4 14.5 2 10 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
                {event.locationType === "hybrid" && (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M4 10h12M10 4v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                )}
                {event.locationType === "online" && (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <rect x="2" y="5" width="16" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M5 5l5-2 5 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
                Location
              </div>
              <div className="info-value">{event.location || "Location not set"}</div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M3.5 13.5c0-2.5 2.5-4.5 6.5-4.5s6.5 2 6.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Attendance
              </div>
              <div className="info-value">
                {event.attending || 0} / {event.capacity || 0} attending
              </div>
            </div>
          </div>

          <div className="event-detail-description">
            <h3>Description</h3>
            <p>{event.description || "No description available."}</p>
          </div>

          <div className="event-detail-tags">
            <div className="tags-section">
              <h3>Event Type</h3>
              <div className="tags-row">
                {event.eventType && (
                  <span 
                    className="event-type-tag"
                    style={{ backgroundColor: getEventTypeColor(event.eventType) }}
                  >
                    {event.eventType}
                  </span>
                )}
                {event.locationType && (
                  <span 
                    className="location-type-tag"
                    style={{ backgroundColor: getLocationTypeColor(event.locationType) }}
                  >
                    {event.locationType}
                  </span>
                )}
              </div>
            </div>

            <div className="tags-section">
              <h3>Tags</h3>
              <div className="hashtags-row">
                {event.tags && event.tags.length > 0 ? (
                  event.tags.map((tag, idx) => (
                    <span key={idx} className="hashtag">#{tag}</span>
                  ))
                ) : (
                  <span className="hashtag">No tags</span>
                )}
              </div>
            </div>
          </div>

          {event.externalLink && (
            <div className="event-external-link">
              <a href={event.externalLink} target="_blank" rel="noopener noreferrer" className="external-link-btn">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M6 3h7v7M13 3l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Visit External Link
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

