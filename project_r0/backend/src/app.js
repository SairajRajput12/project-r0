import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes.js'; 
import taskRoutes from './modules/task/task.routes.js';
import NotesRoutes from './modules/notes/notes.routes.js'; 
import MetricRoutes from './modules/metrics/metrics.routes.js'; 
import RuleRoutes from './modules/rule-engine/rule-engine.route.js'; 
const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.use(cors());
app.use(express.json());

// using the auth routes
app.use('/api/auth', authRoutes);
app.use('/api/task',taskRoutes); 
app.use('/api/notes',NotesRoutes); 
app.use('/api/metrics',MetricRoutes); 
app.use('/api/rule-engine',RuleRoutes); 
// block for handling the error messages
app.use((err,req,res,next) => {
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error"
  })
})

app.get('/', (req, res) => {
  res.send('Express server is running');
});


export default app;
