import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import TransactionTable from '../components/trading/TransactionTable';
import { Wallet, Activity, History } from 'lucide-react';

const UserPanelPage = () => {
  const { user } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions');
      setTransactions(res.data);
    } catch (error) {
      console.error('Failed to fetch transactions', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePortfolioValue = () => {
    // A simplified portfolio value based on approved buy transactions minus approved sell transactions
    // In a real app, this would query current stock prices for held shares.
    return user.balance; // just returning balance for now as placeholder
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Your Portfolio</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your funds and view transaction history</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-4 opacity-80">
            <Wallet className="h-6 w-6" />
            <h3 className="text-lg font-medium">Available Cash</h3>
          </div>
          <p className="text-4xl font-bold">${user.balance?.toFixed(2)}</p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 mb-4 text-gray-500 dark:text-gray-400">
            <Activity className="h-6 w-6" />
            <h3 className="text-lg font-medium">Total Trades</h3>
          </div>
          <p className="text-4xl font-bold text-gray-900 dark:text-white">{transactions.length}</p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 mb-4 text-gray-500 dark:text-gray-400">
            <History className="h-6 w-6" />
            <h3 className="text-lg font-medium">Pending Approvals</h3>
          </div>
          <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-500">
            {transactions.filter(t => t.status === 'pending').length}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Transaction History</h3>
        </div>
        
        <div className="p-6">
          {loading ? (
             <div className="flex justify-center py-8">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
             </div>
          ) : (
            <TransactionTable transactions={transactions} isAdmin={false} />
          )}
        </div>
      </div>
    </div>
  );
};

export default UserPanelPage;
