import React, { useState, useEffect } from 'react';
import api from '../services/api';
import TransactionTable from '../components/trading/TransactionTable';
import { ShieldCheck, Users, TrendingUp } from 'lucide-react';

const AdminPanelPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions/all');
      setTransactions(res.data);
    } catch (error) {
      console.error('Failed to fetch all transactions', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    if(!window.confirm(`Are you sure you want to ${status} this transaction?`)) return;
    
    try {
      await api.put(`/transactions/${id}/status`, { status });
      // Update local state
      setTransactions(transactions.map(t => 
        t._id === id ? { ...t, status } : t
      ));
    } catch (error) {
      alert(error.response?.data?.message || 'Update failed');
    }
  };

  const pendingCount = transactions.filter(t => t.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Control Panel</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage users and approve trades</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Pending Requests</p>
            <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-500">{pendingCount}</p>
          </div>
          <div className="h-16 w-16 bg-yellow-50 dark:bg-yellow-900/20 rounded-full flex items-center justify-center text-yellow-500">
            <TrendingUp className="h-8 w-8" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total System Trades</p>
            <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">{transactions.length}</p>
          </div>
          <div className="h-16 w-16 bg-purple-50 dark:bg-purple-900/20 rounded-full flex items-center justify-center text-purple-500">
            <Users className="h-8 w-8" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Global Trade Requests</h3>
          {pendingCount > 0 && (
            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full">
              {pendingCount} Actions Required
            </span>
          )}
        </div>
        
        <div className="p-6">
          {loading ? (
             <div className="flex justify-center py-8">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
             </div>
          ) : (
            <TransactionTable 
              transactions={transactions} 
              isAdmin={true} 
              onStatusUpdate={handleStatusUpdate} 
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanelPage;
