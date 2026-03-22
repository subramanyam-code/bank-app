export interface UserProfile {
  id: string;
  email: string;
  name?: string;
  role?: 'user' | 'admin';
  balance: number;
  created_at: string;
}

export interface Account {
  id: string;
  user_id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit';
  balance: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  amount: number;
  type: 'deposit' | 'withdrawal' | 'transfer';
  description?: string;
  created_at: string;
}
