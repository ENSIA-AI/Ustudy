const pool = require('../config/db');

exports.getAllEvents = async (req, res, next) => {
    try {
        const result = await pool.query('SELECT * FROM events ORDER BY date ASC, time ASC');
        res.json({
            status: 'success',
            results: result.rowCount,
            data: result.rows
        });
    } catch (err) {
        next(err);
    }
};

exports.createEvent = async (req, res, next) => {
    try {
        const {
            event_title,
            description,
            date,
            time,
            location_type,
            location,
            categorie,
            capacity,
            orgnizer_name,
            tags,
            interest_id
        } = req.body;


        if (!event_title || !description || !date || !time || !location || !orgnizer_name) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const query = `
      INSERT INTO events (
        event_title, description, date, time, location_type, location, 
         capacity, orgnizer_name, tags, interest_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;




        let insertQuery = `
      INSERT INTO events (
        event_title, description, date, time, location_type, location, 
        capacity, orgnizer_name, tags, interest_id
        ${categorie ? ', categorie' : ''}
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10 ${categorie ? ', $11' : ''})
      RETURNING *
    `;

        const values = [
            event_title, description, date, time, location_type, location,
            capacity || 50, orgnizer_name, tags || '', interest_id || null
        ];

        if (categorie) {
            values.push(categorie);
        }

        const result = await pool.query(insertQuery, values);

        res.status(201).json({
            status: 'success',
            data: result.rows[0]
        });

    } catch (err) {
        next(err);
    }
};
