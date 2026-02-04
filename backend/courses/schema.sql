-- REFERENCE ONLY - Tables already exist in main database
-- This file documents the expected schema for the courses backend

-- Table: course (already exists)
-- course_id UUID PRIMARY KEY
-- instructor_id UUID (references users)
-- title, instructor, category, difficulty, price, rating
-- students, lessons, duration, thumbnail, description
-- isbestseller, isnew, created_at, updated_at

-- Table: enrollments (already exists)
-- enrollment_id UUID PRIMARY KEY
-- user_id UUID (references users)
-- course_id UUID (references course)
-- enrollment_date, progress, completion_date, created_at
