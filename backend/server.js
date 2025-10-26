import express from 'express';
import dotenv from 'dotenv';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import journalRoutes from './routes/journal.routes.js';
import errorHandler from './middlewares/error.middleware.js';

dotenv.config(); // Load environment variables from .env file

connectDB();

const app = express();

app.use(express.json({ limit: '100mb' })); // Parse JSON bodies, increase limit for base64 images/drawings
app.use(cookieParser()); // Allows reading cookies from the request.
app.use(cors({
    origin: process.env.FRONTEND_URL, // Allow requests from the frontend URL
    credentials: true // Allow cookies to be sent with requests
}));
app.use(helmet()); // Set security headers
if (process.env.NODE_ENV === 'development') 
{
    app.use(morgan('dev')); // Log requests in development mode
}

app.use('/api/auth', authRoutes); // Authentication routes
app.use('/api/journal', journalRoutes); // Journal routes

app.use(errorHandler); // Global error handler

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});




// // Middleware
// app.use(cors()); // Enable CORS for all origins


// // MongoDB Connection
// mongoose.connect(process.env.MONGODB_URI)
//   .then(() => console.log('MongoDB connected successfully!'))
//   .catch(err => console.error('MongoDB connection error:', err));

// // Routes
// app.use('/api/journal', journalRoutes);

// // Basic route for testing
// app.get('/', (req, res) => {
//   res.send('MindMemo Backend API is running!');
// });

// // Start the server
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });