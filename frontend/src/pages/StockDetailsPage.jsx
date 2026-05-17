import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import ChartComponent from '../components/stock/ChartComponent';
import { BookmarkPlus, BookmarkMinus, ArrowLeft, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

const StockDetailsPage = () => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const { user, fetchWatchlistCount } = useContext(AuthContext);
  
  const [quote, setQuote] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [inWatchlist, setInWatchlist] = useState(false);
  const [tradeType, setTradeType] = useState('buy');
  const [shares, setShares] = useState(1);
  const [tradeMessage, setTradeMessage] = useState('');

  useEffect(() => {
    fetchStockData();
    checkWatchlist();
  }, [symbol]);

  const fetchStockData = async () => {
    setLoading(true);
    try {
      const [quoteRes, historyRes] = await Promise.all([
        api.get(`/stocks/quote/${symbol}`),
        api.get(`/stocks/history/${symbol}`)
      ]);
      setQuote(quoteRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch stock data');
    } finally {
      setLoading(false);
    }
  };

  const checkWatchlist = async () => {
    try {
      const res = await api.get('/watchlist');
      const exists = res.data.some(item => item.symbol === symbol);
      setInWatchlist(exists);
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleWatchlist = async () => {
    try {
      if (inWatchlist) {
        await api.delete(`/watchlist/${symbol}`);
        setInWatchlist(false);
      } else {
        await api.post('/watchlist', { symbol });
        setInWatchlist(true);
      }
      fetchWatchlistCount();
    } catch (error) {
      console.error('Watchlist toggle failed', error);
    }
  };

  const handleTrade = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/transactions', {
        symbol,
        type: tradeType,
        shares: Number(shares),
        price: quote.current
      });
      setTradeMessage(`Successfully submitted request to ${tradeType} ${shares} shares of ${symbol}.`);
      setShares(1);
      setTimeout(() => setTradeMessage(''), 5000);
    } catch (err) {
      alert(err.response?.data?.message || 'Trade failed');
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;
  if (error) return <div className="text-red-500 text-center mt-20 text-xl">{error}</div>;
  if (!quote) return null;

  const isPositive = quote.change >= 0;

  return (
    <div className="max-w-6xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="h-5 w-5" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content: Chart & Stats */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex flex-wrap justify-between items-start gap-4">
              <div>
                <h1 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white">{symbol}</h1>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                    ${quote.current.toFixed(2)}
                  </span>
                  <span className={`text-xl font-medium flex items-center ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                    {isPositive ? <TrendingUp className="h-6 w-6 mr-1"/> : <TrendingDown className="h-6 w-6 mr-1"/>}
                    {Math.abs(quote.change).toFixed(2)} ({Math.abs(quote.percentChange).toFixed(2)}%)
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">As of latest market data</p>
              </div>
              
              <button 
                onClick={handleToggleWatchlist}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  inWatchlist 
                    ? 'bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                {inWatchlist ? <BookmarkMinus className="h-5 w-5" /> : <BookmarkPlus className="h-5 w-5" />}
                {inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
              </button>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Price History (30 Days)</h3>
              <ChartComponent data={history} />
            </div>
            
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-gray-100 dark:border-gray-700">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Previous Close</p>
                <p className="font-semibold text-gray-900 dark:text-white">${quote.previousClose.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Open</p>
                <p className="font-semibold text-gray-900 dark:text-white">${quote.open.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Day's High</p>
                <p className="font-semibold text-gray-900 dark:text-white">${quote.high.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Day's Low</p>
                <p className="font-semibold text-gray-900 dark:text-white">${quote.low.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Trading Module */}
        <div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 sticky top-24">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
              <DollarSign className="h-6 w-6 text-blue-500" /> Trade {symbol}
            </h2>
            
            <div className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 mb-6">
              <button
                className={`flex-1 py-2 font-medium text-center ${tradeType === 'buy' ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                onClick={() => setTradeType('buy')}
              >
                Buy
              </button>
              <button
                className={`flex-1 py-2 font-medium text-center ${tradeType === 'sell' ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                onClick={() => setTradeType('sell')}
              >
                Sell
              </button>
            </div>

            <form onSubmit={handleTrade} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Shares</label>
                <input 
                  type="number" 
                  min="1" 
                  value={shares} 
                  onChange={(e) => setShares(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 text-right text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">Market Price</span>
                <span className="font-semibold text-gray-900 dark:text-white">${quote.current.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 text-lg">
                <span className="font-bold text-gray-900 dark:text-white">Estimated Total</span>
                <span className="font-bold text-gray-900 dark:text-white">${(shares * quote.current).toFixed(2)}</span>
              </div>
              
              <button 
                type="submit" 
                className={`w-full py-3 rounded-xl font-bold text-white transition-all transform hover:-translate-y-0.5 shadow-lg ${
                  tradeType === 'buy' ? 'bg-green-600 hover:bg-green-700 shadow-green-500/30' : 'bg-red-600 hover:bg-red-700 shadow-red-500/30'
                }`}
              >
                Submit {tradeType === 'buy' ? 'Buy' : 'Sell'} Request
              </button>
            </form>
            
            {tradeMessage && (
              <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm rounded-lg text-center">
                {tradeMessage}
              </div>
            )}
            
            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700 text-sm text-center text-gray-500">
              Your balance: <span className="font-semibold text-gray-900 dark:text-white">${user.balance?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetailsPage;
