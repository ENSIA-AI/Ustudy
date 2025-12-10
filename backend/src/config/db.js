require('dotenv').config();
const { Pool } = require('pg');


const pool = new Pool({
  user: "postgres.pujobicgzhifohtvqkkc",
  password: "uStudy123$$$",
  host: "aws-1-eu-north-1.pooler.supabase.com",
  port: 5432,
  database: "postgres",
  ssl: { rejectUnauthorized: false }  
});

module.exports = pool;
