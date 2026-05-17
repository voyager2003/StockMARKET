import React, { useState, useEffect } from 'react';
import { Search, List } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import StockCard from '../components/stock/StockCard';

const DashboardPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistData, setWatchlistData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const res = await api.get('/watchlist');
      setWatchlist(res.data);
      
      // Fetch current quotes for all items in watchlist
      const promises = res.data.map(item => api.get(`/stocks/quote/${item.symbol}`));
      const quotesRes = await Promise.all(promises);
      
      const combinedData = res.data.map((item, index) => ({
        ...item,
        ...quotesRes[index].data
      }));
      
      setWatchlistData(combinedData);
    } catch (error) {
      console.error('Error fetching watchlist data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/stock/${searchQuery.toUpperCase()}`);
    }
  };

  return (
    <div>
      <div className="mb-10 text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Market <span className="text-blue-600 dark:text-blue-400">Overview</span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Search for stocks, track your favorites, and manage your portfolio all in one place.
        </p>
      </div>

      <div className="max-w-2xl mx-auto mb-12">
        <form onSubmit={handleSearch} className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-6 w-6 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-12 pr-20 py-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-full text-lg focus:ring-0 focus:border-blue-500 text-gray-900 dark:text-white shadow-sm transition-colors"
            placeholder="Search by ticker symbol (e.g., AAPL, TSLA)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            type="submit"
            className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-full font-medium transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-6">
          <List className="h-6 w-6 text-gray-700 dark:text-gray-300" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Watchlist</h2>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : watchlistData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {watchlistData.map((stock) => (
              <StockCard key={stock._id} stock={stock} />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-700">
            <List className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Watchlist is empty</h3>
            <p className="text-gray-500 dark:text-gray-400">
              Search for a stock symbol above and add it to your watchlist to track its performance.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
