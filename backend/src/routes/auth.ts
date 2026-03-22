import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase } from '../lib/supabase';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not set');
}

router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data: existingUser, error: existingError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (existingError && existingError.code !== 'PGRST116') {
      return res.status(500).json({ error: existingError.message });
    }

    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from('users')
      .insert([{ email, password: hashedPassword, name, role: 'user', balance: 0 }])
      .select('*')
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    const token = jwt.sign({ id: data.id, email: data.email, role: data.role }, JWT_SECRET, {
      expiresIn: '24h',
    });

    res.status(201).json({ user: { id: data.id, email: data.email, name: data.name, role: data.role }, token });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, data.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: data.id, email: data.email, role: data.role }, JWT_SECRET, {
      expiresIn: '24h',
    });

    res.json({ user: { id: data.id, email: data.email, name: data.name, role: data.role }, token });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
