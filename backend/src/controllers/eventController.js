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

        // Basic validation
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

        // Note: 'categorie' is an ENUM type in DB, skipping it in insert if not provided 
        // to let it use default or if provided ensure it matches enum. 
        // For simplicity, I'm omitting it from the direct insert list above to rely on default 
        // unless strictly required. However, if the user sends it, we should include it.
        // Let's refine the query to include 'categorie' if possible, but safely.
        // Given usage of 'select categorie' as default, let's try to insert it if provided.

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
