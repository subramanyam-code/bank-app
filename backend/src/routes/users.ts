import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { supabase } from '../lib/supabase';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

router.get('/profile', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const { data, error } = await supabase.from('users').select('id,email,name,role,balance').eq('id', userId).single();
    if (error) return res.status(404).json({ error: 'User not found' });
    res.json({ user: data });
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch profile' });
  }
});

router.put('/profile', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const { name } = req.body;
    const { data, error } = await supabase.from('users').update({ name }).eq('id', userId).select('id,email,name,role,balance').single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ user: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not update profile' });
  }
});

router.put('/change-password', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Old and new password are required' });
    }

    const { data, error } = await supabase.from('users').select('*').eq('id', userId).single();
    if (error || !data) {
      return res.status(404).json({ error: 'User not found' });
    }

    const match = await bcrypt.compare(oldPassword, data.password);
    if (!match) return res.status(401).json({ error: 'Old password is incorrect' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await supabase.from('users').update({ password: hashedPassword }).eq('id', userId);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Password update failed' });
  }
});

export default router;
