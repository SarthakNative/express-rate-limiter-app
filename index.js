import express from "express"
import { rateLimit } from 'express-rate-limit'
import db from './config/database.js'
import bodyParser from 'body-parser';

const app = express();
// const router = express.Router();
const PORT = process.env.PORT || 5000;
app.use(bodyParser.json());
app.use(express.json());

const limiter = rateLimit({
	windowMs: 1 * 60 * 1000, // 15 minutes
	limit: 20, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
})

const userLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 15 minutes
  max: 5, // limit each user to 100 requests per window
  keyGenerator: (req) => req.user?.id, // Use user ID as the key
  message: { error: 'Too many requests from this user, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply the rate limiting middleware to all requests.
app.use(limiter);
app.use(userLimiter);

app.get('/data',(req,res)=>{
  res.send("data from server");
});

// Basic route
app.get('/', (req, res) => {
  res.send('Hello, Express World!');
});

app.post('/api/users', (req, res) => {
  const { username, email, password } = req.body;

  const query = 'INSERT INTO user (username, email, password) VALUES (?, ?, ?)';
  db.query(query, [username, email, password], (err, result) => {
    if (err) {
      console.error('Error executing query:', err.stack);
      return res.status(400).send('Error creating user');
    }
    res.status(201).send('User created successfully');
  });
});

// Example Route: Get all users
app.get('/api/users', (req, res) => {
  db.query('SELECT * FROM user', (err, results) => {
    if (err) {
      console.error('Error executing query:', err.stack);
      return res.status(500).send('Database error');
    }
    res.json(results);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});