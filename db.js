const {Pool} = require('pg'); // Import the Pool class from the pg module
require('dotenv').config();   // Import the dotenv module to load environment variables, meaning we can use a .env file to store sensitive information like database credentials globally. This is a good practice to avoid hardcoding sensitive information in the codebase.

const pool = new Pool({
    connectionString:process.env.DATABASE_URL, // Use the DATABASE_URL environment variable for the connection string
    ssl: {rejectUnauthorized: false} // Disable SSL certificate verification (useful for self-signed certificates)
})

pool.query('SELECT NOW()', (err, res) => { // Execute a simple query to test the database connection
    if(err) {
        console.error('Error connecting to the database:', err); 
    } else {
        console.log('Database connected successfully:', res.rows[0]); 
    }
})

module.exports = pool; // Export the pool instance for use in other parts of the application