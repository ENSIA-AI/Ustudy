CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  difficulty VARCHAR(50),
  duration VARCHAR(50),
  lessons INTEGER DEFAULT 0,
  price NUMERIC(10,2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'Draft',
  thumbnail TEXT,
  students INTEGER DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 0,
  instructor VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enrollments (
  id SERIAL PRIMARY KEY,
  user_email VARCHAR(255) NOT NULL,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMP DEFAULT NOW(),
  progress INTEGER DEFAULT 0,
  UNIQUE(user_email, course_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_email);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
