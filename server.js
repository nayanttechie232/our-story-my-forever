import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';

const app = express();
app.use(cors());
app.use(express.json({ limit: '20kb' }));

const Wish = mongoose.model('Wish', new mongoose.Schema({
  wish: { type: String, required: true, trim: true, maxlength: 300 },
  createdAt: { type: Date, default: Date.now },
}));

app.get('/api/health', (_, res) => res.json({ mongo: mongoose.connection.readyState === 1 }));
app.post('/api/wishes', async (req, res) => {
  const wish = String(req.body?.wish || '').trim();
  if (!wish || wish.length > 300) return res.status(400).json({ error: 'Please write a wish under 300 characters.' });
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'MongoDB is not connected.' });
  const saved = await Wish.create({ wish });
  res.status(201).json({ id: saved.id, createdAt: saved.createdAt });
});

const port = process.env.PORT || 3001;
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI).then(() => console.log('MongoDB connected')).catch((error) => console.error('MongoDB connection failed:', error.message));
} else {
  console.log('MongoDB not configured — wishes will use the browser fallback.');
}
app.listen(port, () => console.log(`Wish server listening on ${port}`));
