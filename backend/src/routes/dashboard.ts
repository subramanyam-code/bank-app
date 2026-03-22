import { Router } from 'express';
import { supabase } from '../lib/supabase';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

router.get('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;

    const { data: accounts, error: accountsError } = await supabase.from('accounts').select('*').eq('user_id', userId);
    if (accountsError) return res.status(500).json({ error: accountsError.message });

    const { data: transactions, error: transactionsError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (transactionsError) return res.status(500).json({ error: transactionsError.message });

    const totalBalance = accounts?.reduce((sum: number, account: any) => sum + (account.balance || 0), 0) ?? 0;

    res.json({ accounts, transactions, totalBalance });
  } catch (err) {
    res.status(500).json({ error: 'Could not load dashboard data' });
  }
});

export default router;
