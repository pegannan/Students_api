const pool = require('./db');        // Import the database connection pool from db.js
const express = require('express'); // Import Express
const app = express();              // Create an Express app instance
const cors = require('cors');       // Import CORS middleware to handle cross-origin requests
const PORT = 3003; // Define the port number


app.use(cors());
app.use(express.json()); // Middleware to parse JSON request bodies

app.post('/api/students', async (req, res) => {
    const { name, email, studentId, course, mealPlan } = req.body;

    // validate missing fields
    if (!name || !email || !studentId || !mealPlan || !course) {
        return res.status(400).json({error: 'Missing required fields'});
    }

    //try and catch block to handle errors
    try {
        const result = await pool.query(
            `INSERT INTO students (name, email, student_id, course, meal_plan) 
            VALUES($1, $2, $3, $4, $5) RETURNING *;`,        //these are placeholders for the values to be inserted into the database, called parametised placeholders
            [name, email, studentId, course, mealPlan]
        );
        res.status(201).json({
            message: 'Student created successfully',
            student: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') { // Unique violation error code in PostgreSQL
            return res.status(400).json({error: 'Student email or student ID already exists'});
        }
        console.error('Error creating student:', error);
        return res.status(500).json({error: 'Internal server error'});
    }

});

//create the CRUD - Create, read, update, delete
//so create a route to get all students, a route to get a student by id, a route to update a student by id, and a route to delete a student by id,

//create a route to get all students
app.get('/api/students', async (req, res) => {
    // try to get students and catch block to handle errors
    try {
        const result = await pool.query('SELECT * FROM students');
        res.status(200).json({ students: result.rows });
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});

//create a route to get a student by student_id
app.get('/api/students/:id', async (req, res) => {
    const { id } = req.params;  //params is used to get the id from the url, so if the url is /api/students/1, then id will be 1

    try {
        const result = await pool.query('SELECT * FROM students WHERE student_id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({error: 'Student not found'});
        }
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching student:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});


//create a route to update a student by the student_id

app.put('/api/students/:id', async (req, res) => {
    const { id } = req.params;
    const { name, email, studentId, course, mealPlan } = req.body;

    try {
        const result = await pool.query(
            'UPDATE students SET name = $1, email = $2, student_id = $3, course = $4, meal_plan = $5 WHERE student_id = $6 RETURNING *',
            [name, email, studentId, course, mealPlan, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({error: 'Student not found'});
        }
        res.status(200).json({
            message: 'Student updated successfully',
            student: result.rows[0]
        });
    } catch (error) { 
        console.error('Error updating student:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});


//create a route to delete a student by the student_id
app.delete('/api/students/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query('DELETE FROM students WHERE student_id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({error: 'Student not found'});
        }
        res.status(200).json({
            message: 'Student deleted successfully',
            student: result.rows[0]
        });
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`)}
)
