import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import showRoutes from './routes/shows';
import ruleProfileRoutes from './routes/ruleProfiles';
import showOperationsRoutes from './routes/showOperations';
import resultRoutes from './routes/results';
import catalogueRoutes from './routes/catalogue';
import certificateRoutes from './routes/certificates';
import operationsSummaryRoutes from './routes/operationsSummary';
import dogRoutes from './routes/dogs';
import breedRoutes from './routes/breeds';
import registrationRoutes from './routes/registrations';
import awardRoutes from './routes/awards';
import userRoutes from './routes/users';
import reportRoutes from './routes/reports';
import { getJwtSecret } from './config/jwt';

dotenv.config();
getJwtSecret();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/shows', showRoutes);
app.use('/api/shows', ruleProfileRoutes);
app.use('/api/shows', showOperationsRoutes);
app.use('/api/shows', resultRoutes);
app.use('/api/shows', catalogueRoutes);
app.use('/api/shows', certificateRoutes);
app.use('/api/shows', operationsSummaryRoutes);
app.use('/api/dogs', dogRoutes);
app.use('/api/breeds', breedRoutes);
app.use('/api', registrationRoutes); // Registration routes use /api/shows/:showId/... pattern
app.use('/api', awardRoutes); // Award routes use /api/shows/:showId/... pattern
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Dog Show Management API is running' });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  const status = err.status || 500;
  res.status(status).json({
    error: status >= 500 ? 'Internal server error' : err.message || 'Request failed',
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});






