import { Router } from 'express';
import { supabase } from '../lib/supabase';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);
router.use(requireAdmin);

router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase.from('users').select('id,email,name,role,balance,created_at');
    if (error) return res.status(500).json({ error: error.message });
    res.json({ users: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not retrieve users' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { data, error } = await supabase.from('users').select('id,email,name,role,balance,created_at').eq('id', id).single();
    if (error) return res.status(404).json({ error: 'User not found' });
    res.json({ user: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not retrieve user details' });
  }
});

export default router;
