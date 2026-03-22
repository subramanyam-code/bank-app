import { supabase } from './src/lib/supabase';

async function createTables() {
  console.log('Attempting to create database tables...');

  try {
    // Try to insert a dummy record to see if tables exist
    // This will fail if tables don't exist, which is expected

    console.log('Checking if users table exists...');
    const { error: userError } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (userError) {
      console.log('❌ Users table does not exist');
      console.log('Please create the tables manually in Supabase Dashboard → SQL Editor');
      console.log('Run the SQL script from: backend/database-schema.sql');
      return;
    }

    console.log('✅ Users table exists');

    console.log('Checking if accounts table exists...');
    const { error: accountError } = await supabase
      .from('accounts')
      .select('*')
      .limit(1);

    if (accountError) {
      console.log('❌ Accounts table does not exist');
      console.log('Please create the tables manually in Supabase Dashboard → SQL Editor');
      return;
    }

    console.log('✅ Accounts table exists');

    console.log('Checking if transactions table exists...');
    const { error: transactionError } = await supabase
      .from('transactions')
      .select('*')
      .limit(1);

    if (transactionError) {
      console.log('❌ Transactions table does not exist');
      console.log('Please create the tables manually in Supabase Dashboard → SQL Editor');
      return;
    }

    console.log('✅ Transactions table exists');
    console.log('🎉 All tables exist! You can now register users.');

  } catch (error) {
    console.error('Error checking tables:', error);
  }
}

createTables();