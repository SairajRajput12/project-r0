import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes.js'; 
import taskRoutes from './modules/task/task.routes.js';
import NotesRoutes from './modules/notes/notes.routes.js'; 
import MetricRoutes from './modules/metrics/metrics.routes.js'; 
import RuleRoutes from './modules/rule-engine/rule-engine.route.js'; 
import globalRoutes from './modules/global/global.routes.js';
import focusRoutes from './modules/focus/focus.routes.js';
import errorHandler from './shared/middleware/error.middleware.js';
import requestLogger from './shared/middleware/requestLogger.middleware.js';
import activityRoutes from './modules/activity/activity.route.js'
import { apiRateLimiter, focusRateLimiter,metricsRateLimiter} from './shared/middleware/rateLimit.middleware.js';
import helmet from "helmet";
import { corsOptions } from "./config/cors.config.js";
import bodyParser from 'body-parser'; 
import cookieParser from 'cookie-parser';

const app = express();
app.disable('etag');

app.use((req, res, next) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    // Ignore conditional-GET headers; these dynamic endpoints must return 200 with a body.
    delete req.headers['if-none-match'];
    delete req.headers['if-modified-since'];

    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    res.removeHeader('ETag');
  }
  next();
});

app.use(helmet()); 
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(requestLogger);

const REQUEST_BODY_LIMIT_BYTES = 1024 * 1024; 

app.use((req, res, next) => {
  const contentLength = Number(req.headers['content-length'] || 0);

  if (contentLength > REQUEST_BODY_LIMIT_BYTES) {
    const error = new Error('Request body exceeds the 1MB limit.');
    error.statusCode = 413;
    error.message = 'Request body exceeds the 1MB limit'; 
    error.stack = 'Payload exceeds the size'; 
    return next(error);
  }

  next();
});


app.use(bodyParser.json({
    limit: '1mb'
}));

app.use(bodyParser.urlencoded({
    limit: '1mb',
    extended: true
}));


// using the auth routes
app.use('/api/auth',apiRateLimiter, authRoutes);
app.use('/api/task',apiRateLimiter,taskRoutes); 
app.use('/api/notes',apiRateLimiter,NotesRoutes); 
app.use('/api/metrics',metricsRateLimiter,MetricRoutes); 
app.use('/api/rule-engine',apiRateLimiter,RuleRoutes); 
app.use('/api/focus',apiRateLimiter,focusRateLimiter,focusRoutes);
app.use('/api',apiRateLimiter, globalRoutes);
app.use('/api/activitylog',apiRateLimiter,activityRoutes)
app.get('/api/health', (req, res) => {
  req.log.info('Health check endpoint called');
  res.status(200).send('OK');
});

app.get('/', (req, res) => {
  req.log.info('Root endpoint called');
  res.send('Express server is running');
});

// block for handling the error messages (must be LAST)
app.use(errorHandler);


export default app;
