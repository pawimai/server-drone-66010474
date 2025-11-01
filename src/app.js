import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
import notFound from './middlewares/notFound.js';
import { errorHandler } from './middlewares/error.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false }));

app.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false
}));

// Routes
app.use('/', routes);

// 404 & Error
app.use(notFound);
app.use(errorHandler);

export default app;
