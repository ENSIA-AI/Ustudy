const express = require('express')
const cors = require('cors')
require('dotenv').config()
const pool = require('./db')

const app = express()
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())

const auth = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' })
  const token = header.split(' ')[1]
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString())
    req.user = { id: payload.id, userType: payload.userType || payload.USER_TYPE }
    next()
  } catch (e) {
    res.status(401).json({ error: 'Invalid' })
  }
}

app.get('/', (req, res) => res.json({ status: 'ok' }))

app.get('/courses', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM course ORDER BY created_at DESC')
    res.json(result.rows.map(r => ({ ...r, id: r.course_id })))
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.get('/catalogue', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM course 
       WHERE course_id NOT IN (
         SELECT course_id FROM enrollments WHERE user_id = $1
       )
       ORDER BY created_at DESC`,
      [req.user.id]
    )
    res.json(result.rows.map(r => ({ ...r, id: r.course_id })))
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.post('/courses', auth, async (req, res) => {
  try {
    const { title, description, category, difficulty, duration, lessons, price, thumbnail } = req.body
    const userRes = await pool.query('SELECT name FROM users WHERE id = $1', [req.user.id])
    const instructor = userRes.rows[0]?.name || 'Unknown'
    const result = await pool.query(
      `INSERT INTO course (instructor_id, title, instructor, category, difficulty, price, lessons, duration, thumbnail, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [req.user.id, title, instructor, category, difficulty, price || 0, lessons, duration, thumbnail, description]
    )
    res.status(201).json({ ...result.rows[0], id: result.rows[0].course_id })
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.put('/courses/:id', auth, async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, category, difficulty, duration, lessons, price, thumbnail, instructor } = req.body
    const check = await pool.query('SELECT instructor_id FROM course WHERE course_id = $1', [id])
    if (check.rows.length === 0) return res.status(404).json({ error: 'None' })
    if (check.rows[0].instructor_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    const result = await pool.query(
      `UPDATE course SET title=$1, description=$2, category=$3, difficulty=$4, duration=$5, lessons=$6, price=$7, thumbnail=$8, instructor=$9, updated_at=NOW()
       WHERE course_id=$10 RETURNING *`,
      [title, description, category, difficulty, duration, lessons, price || 0, thumbnail, instructor, id]
    )
    res.json({ ...result.rows[0], id: result.rows[0].course_id })
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.delete('/courses/:id', auth, async (req, res) => {
  try {
    const { id } = req.params
    const check = await pool.query('SELECT instructor_id FROM course WHERE course_id = $1', [id])
    if (check.rows.length === 0) return res.status(404).json({ error: 'None' })
    if (check.rows[0].instructor_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' })

    await pool.query('DELETE FROM course WHERE course_id = $1', [id])
    res.json({ success: true })
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.get('/my-courses', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, c.course_id as id FROM course c
       JOIN enrollments e ON c.course_id = e.course_id
       WHERE e.user_id = $1 ORDER BY e.created_at DESC`,
      [req.user.id]
    )
    res.json(result.rows)
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.get('/instructor', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM course WHERE instructor_id = $1 ORDER BY created_at DESC', [req.user.id])
    res.json(result.rows.map(r => ({ ...r, id: r.course_id })))
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.post('/enroll', auth, async (req, res) => {
  try {
    const { courseId } = req.body
    const existing = await pool.query(
      'SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2',
      [req.user.id, courseId]
    )
    if (existing.rows.length > 0) return res.json({ message: 'Enrolled' })
    const result = await pool.query(
      'INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2) RETURNING *',
      [req.user.id, courseId]
    )
    res.status(201).json(result.rows[0])
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.delete('/enroll/:id', auth, async (req, res) => {
  try {
    const { id } = req.params
    await pool.query('DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2', [req.user.id, id])
    res.json({ success: true })
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

app.delete('/enrollments', auth, async (req, res) => {
  try {
    const { course_id } = req.body
    await pool.query('DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2', [req.user.id, course_id])
    res.json({ success: true })
  } catch (e) {
    res.status(500).json({ error: 'Failed' })
  }
})

pool.on('error', () => { })
const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(PORT))


