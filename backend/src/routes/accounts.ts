import { Router } from 'express';
import { supabase } from '../lib/supabase';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const { data, error } = await supabase.from('accounts').select('*').eq('user_id', userId);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ accounts: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch accounts' });
  }
});

router.post('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const { name, type } = req.body;
    if (!name || !type) return res.status(400).json({ error: 'Account name and type are required' });

    const { data, error } = await supabase
      .from('accounts')
      .insert([{ user_id: userId, name, type, balance: 0 }])
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ account: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not create account' });
  }
});

router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const accountId = req.params.id;
    const userId = req.user?.id;
    const { data, error } = await supabase.from('accounts').select('*').eq('id', accountId).eq('user_id', userId).single();
    if (error) return res.status(404).json({ error: 'Account not found' });
    res.json({ account: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch account' });
  }
});

router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const accountId = req.params.id;
    const userId = req.user?.id;
    const updates = req.body;

    const { data, error } = await supabase
      .from('accounts')
      .update(updates)
      .eq('id', accountId)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json({ account: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not update account' });
  }
});

router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const accountId = req.params.id;
    const userId = req.user?.id;

    const { error } = await supabase.from('accounts').delete().eq('id', accountId).eq('user_id', userId);
    if (error) return res.status(500).json({ error: error.message });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Could not delete account' });
  }
});

export default router;
