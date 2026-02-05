const express = require('express')
const cors = require('cors')
const pool = require('./db')

const app = express()
app.use(cors())
app.use(express.json())

app.get('/courses', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM course ORDER BY created_at DESC')
    res.json(result.rows.map(r => ({ ...r, id: r.course_id, driveLink: r.drive_link })))
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch courses' })
  }
})

app.get('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params
    const result = await pool.query('SELECT * FROM course WHERE course_id = $1', [id])
    if (result.rows.length === 0) return res.status(404).json({ error: 'Course not found' })
    const row = result.rows[0]
    res.json({ ...row, id: row.course_id, driveLink: row.drive_link })
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch course' })
  }
})

app.post('/courses', async (req, res) => {
  try {
    const { title, description, category, difficulty, duration, lessons, price, thumbnail, instructor_id, instructor, driveLink } = req.body
    const result = await pool.query(
      `INSERT INTO course (instructor_id, title, instructor, category, difficulty, price, lessons, duration, thumbnail, description, drive_link)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [instructor_id, title, instructor, category, difficulty, price || 0, lessons, duration, thumbnail, description, driveLink || null]
    )
    const row = result.rows[0]
    res.status(201).json({ ...row, id: row.course_id, driveLink: row.drive_link })
  } catch (e) {
    res.status(500).json({ error: 'Failed to create course' })
  }
})

app.put('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, category, difficulty, duration, lessons, price, thumbnail, instructor, driveLink } = req.body
    const result = await pool.query(
      `UPDATE course SET title=$1, description=$2, category=$3, difficulty=$4, duration=$5, lessons=$6, price=$7, thumbnail=$8, instructor=$9, drive_link=$10, updated_at=NOW()
       WHERE course_id=$11 RETURNING *`,
      [title, description, category, difficulty, duration, lessons, price || 0, thumbnail, instructor, driveLink || null, id]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Course not found' })
    const row = result.rows[0]
    res.json({ ...row, id: row.course_id, driveLink: row.drive_link })
  } catch (e) {
    res.status(500).json({ error: 'Failed to update course' })
  }
})

app.delete('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params
    const result = await pool.query('DELETE FROM course WHERE course_id = $1 RETURNING *', [id])
    if (result.rows.length === 0) return res.status(404).json({ error: 'Course not found' })
    res.json({ success: true })
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete course' })
  }
})

app.get('/enrollments/:userid', async (req, res) => {
  try {
    const { userid } = req.params
    const result = await pool.query(
      `SELECT c.*, c.course_id as id FROM course c
       INNER JOIN enrollments e ON c.course_id = e.course_id
       WHERE e.user_id = $1 ORDER BY e.created_at DESC`,
      [userid]
    )
    res.json(result.rows)
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch enrollments' })
  }
})

app.post('/enrollments', async (req, res) => {
  try {
    const { user_id, course_id } = req.body
    const existing = await pool.query(
      'SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2',
      [user_id, course_id]
    )
    if (existing.rows.length > 0) {
      return res.json({ message: 'Already enrolled' })
    }
    const result = await pool.query(
      'INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2) RETURNING *',
      [user_id, course_id]
    )
    res.status(201).json(result.rows[0])
  } catch (e) {
    res.status(500).json({ error: 'Failed to enroll' })
  }
})

app.delete('/enrollments', async (req, res) => {
  try {
    const { user_id, course_id } = req.body
    await pool.query('DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2', [user_id, course_id])
    res.json({ success: true })
  } catch (e) {
    res.status(500).json({ error: 'Failed to unenroll' })
  }
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
