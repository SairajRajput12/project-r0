import express from 'express';
import cors from 'cors';
import routes from './routes/test-db.routes.js';
import authRoutes from './routes/auth.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', routes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.send('Express server is running');
});


export default app;
