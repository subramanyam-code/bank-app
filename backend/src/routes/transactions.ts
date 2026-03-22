import { Router } from 'express';
import { supabase } from '../lib/supabase';
import { authenticateToken, AuthRequest } from '../middleware/auth';

type TransactionType = 'deposit' | 'withdrawal' | 'transfer';

const router = Router();
router.use(authenticateToken);

router.get('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json({ transactions: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch transactions' });
  }
});

router.post('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const { account_id, amount, type, description, target_account_id } = req.body as {
      account_id: string;
      amount: number;
      type: TransactionType;
      description?: string;
      target_account_id?: string;
    };

    if (!account_id || !amount || !type) {
      return res.status(400).json({ error: 'account_id, amount and type are required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Transaction amount must be positive' });
    }

    const { data: account, error: accountError } = await supabase
      .from('accounts')
      .select('*')
      .eq('id', account_id)
      .eq('user_id', userId)
      .single();

    if (accountError || !account) {
      return res.status(404).json({ error: 'Source account not found' });
    }

    let newBalance = account.balance;

    if (type === 'withdrawal' || type === 'transfer') {
      if (account.balance < amount) {
        return res.status(400).json({ error: 'Insufficient funds' });
      }
      newBalance = account.balance - amount;
    } else {
      newBalance = account.balance + amount;
    }

    const transactionPayload = {
      user_id: userId,
      account_id,
      amount,
      type,
      description: description || '',
      target_account_id: target_account_id || null,
    };

    const updateAccount = await supabase.from('accounts').update({ balance: newBalance }).eq('id', account_id).single();
    if (updateAccount.error) {
      return res.status(500).json({ error: updateAccount.error.message });
    }

    if (type === 'transfer' && target_account_id) {
      const { data: target, error: targetError } = await supabase
        .from('accounts')
        .select('*')
        .eq('id', target_account_id)
        .single();

      if (targetError || !target) {
        return res.status(404).json({ error: 'Target account not found' });
      }

      const transferBalance = target.balance + amount;
      const transferUpdate = await supabase.from('accounts').update({ balance: transferBalance }).eq('id', target_account_id);
      if (transferUpdate.error) {
        return res.status(500).json({ error: transferUpdate.error.message });
      }
    }

    const insertTransaction = await supabase.from('transactions').insert([transactionPayload]).select('*').single();
    if (insertTransaction.error) {
      return res.status(500).json({ error: insertTransaction.error.message });
    }

    res.status(201).json({ transaction: insertTransaction.data });
  } catch (error) {
    res.status(500).json({ error: 'Transaction failed' });
  }
});

router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const id = req.params.id;
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) return res.status(404).json({ error: 'Transaction not found' });
    res.json({ transaction: data });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch transaction' });
  }
});

export default router;
