
import React, { useState } from 'react';
import './Events.css';

const Events = () => {
  const [activeCategory, setActiveCategory] = useState('All Events');
  

  const events = [
    {
      id: 1,
      title: "Machine Learning Paper Review",
      description: "Discussing latest research papers in computer vision and NLP",
      date: "Monday, Jan 15",
      time: "7:00 PM - 9:00 PM",
      location: "Virtual (Zoom)",
      attending: "24/30",
      organizer: "AI Study Circle",
      category: "Academic"
    },
    {
      id: 2,
      title: "React.js Workshop: Advanced Patterns",
      description: "Deep dive into advanced React patterns, hooks, and performance optimization",
      date: "Tuesday, Jan 16",
      time: "2:00 PM - 5:00 PM",
      location: "Tech Hub, Downtown",
      attending: "18/25",
      organizer: "Full-Stack Developers Club",
      category: "Workshops"
    },
    {
      id: 3,
      title: "Coffee & Code Session",
      description: "Casual coding session where we work on personal projects and help each other",
      date: "Wednesday, Jan 17",
      time: "10:00 AM - 12:00 PM",
      location: "Café Nexus",
      attending: "12/15",
      organizer: "Local Dev Community",
      category: "Social"
    },
    {
      id: 4,
      title: "Data Science Career Panel",
      description: "Industry professionals share insights about data science careers",
      date: "Thursday, Jan 18",
      time: "6:30 PM - 8:30 PM",
      location: "University Auditorium",
      attending: "156/200",
      organizer: "Data Science Society",
      category: "Career"
    }
  ];

 
  const calendarDays = [
    { day: 26, currentMonth: false },
    { day: 27, currentMonth: false },
    { day: 28, currentMonth: false },
    { day: 29, currentMonth: false },
    { day: 30, currentMonth: false },
    { day: 31, currentMonth: false },
    { day: 1, currentMonth: true },
    { day: 2, currentMonth: true },
    { day: 3, currentMonth: true },
    { day: 4, currentMonth: true },
    { day: 5, currentMonth: true },
    { day: 6, currentMonth: true },
    { day: 7, currentMonth: true },
    { day: 8, currentMonth: true },
    { day: 9, currentMonth: true },
    { day: 10, currentMonth: true },
    { day: 11, currentMonth: true },
    { day: 12, currentMonth: true },
    { day: 13, currentMonth: true },
    { day: 14, currentMonth: true },
    { day: 15, currentMonth: true },
    { day: 16, currentMonth: true },
    { day: 17, currentMonth: true },
    { day: 18, currentMonth: true },
    { day: 19, currentMonth: true },
    { day: 20, currentMonth: true },
    { day: 21, currentMonth: true },
    { day: 22, currentMonth: true },
    { day: 23, currentMonth: true },
    { day: 24, currentMonth: true },
    { day: 25, currentMonth: true },
    { day: 26, currentMonth: true },
    { day: 27, currentMonth: true },
    { day: 28, currentMonth: true },
    { day: 29, currentMonth: true },
    { day: 30, currentMonth: true },
    { day: 1, currentMonth: false },
    { day: 2, currentMonth: false },
    { day: 3, currentMonth: false },
    { day: 4, currentMonth: false },
    { day: 5, currentMonth: false },
    { day: 6, currentMonth: false }
  ];


  const filteredEvents = activeCategory === 'All Events' 
    ? events 
    : events.filter(event => event.category === activeCategory);

  // Categories for filtering
  const categories = ['All Events', 'Academic', 'Workshops', 'Social', 'Career'];

  return (
    <div className="div">

      <div className="event">
        <header className="header">
          <h1>Events & Calendar</h1>
          <p>Stay organized with synchronized events and study sessions</p>
        </header>

        <div className="heroo">
          <h2>Events & Calendar</h2>
          <p>Never miss a study session, workshop, or networking event. Sync with your calendar and get notified.</p>
        </div>

        <div className="container">
          <div className="left-panel">
            <div className="filter-tabs">
              {categories.map(category => (
                <button
                  key={category}
                  className={`tab ${activeCategory === category ? 'active' : ''}`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="calendar-section">
              <h3>Calendar</h3>
              <div className="calendar">
                <div className="calendar-header">
                  <h4>November 2025</h4>
                </div>
                <div className="weekdays">
                  <div>Su</div>
                  <div>Mo</div>
                  <div>Tu</div>
                  <div>We</div>
                  <div>Th</div>
                  <div>Fr</div>
                  <div>Sa</div>
                </div>
                <div className="days-grid">
                  {calendarDays.map((dayInfo, index) => (
                    <div 
                      key={index} 
                      className={`day ${!dayInfo.currentMonth ? 'other-month' : ''}`}
                    >
                      {dayInfo.day}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="quick-actions">
              <h3>Quick Actions</h3>
              <div className="action-buttons">
                <button className="action-btn">Set Reminders</button>
                <button className="action-btn">Sync Calendar</button>
              </div>
            </div>
          </div>

          <div className="right-panel">
            <div className="events-section">
              <h3>Upcoming Events</h3>
              <div className="events-list">
                {filteredEvents.map(event => (
                  <div key={event.id} className="event-card">
                    <h4>{event.title}</h4>
                    <p className="event-description">{event.description}</p>
                    <div className="event-details">
                      <div className="detail">
                        <span className="icon">⏱</span>
                        <span>{event.date}</span>
                      </div>
                      <div className="detail">
                        <span className="icon">⏱</span>
                        <span>{event.time}</span>
                      </div>
                      <div className="detail">
                        <span className="icon">📍</span>
                        <span>{event.location}</span>
                      </div>
                    </div>
                    <div className="event-footer">
                      <span className="attending">{event.attending} attending</span>
                      <span className="organizer">by {event.organizer}</span>
                    </div>
                    <div className="event-actions">
                      <button className="remind-btn">Remind Me</button>
                      <button className="join-btn">Join Event</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Events;