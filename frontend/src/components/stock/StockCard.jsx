import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';

const StockCard = ({ stock }) => {
  const { symbol, current, change, percentChange } = stock;
  const isPositive = change >= 0;

  return (
    <Link to={`/stock/${symbol}`} className="block">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-all border border-gray-100 dark:border-gray-700 transform hover:-translate-y-1">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
              {symbol}
            </h3>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                ${current?.toFixed(2) || '---'}
              </span>
            </div>
          </div>
          
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-medium ${
            isPositive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
          }`}>
            {isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
            <span>{Math.abs(percentChange)?.toFixed(2)}%</span>
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <Activity className="h-4 w-4" />
            {isPositive ? '+' : '-'}${Math.abs(change)?.toFixed(2)} Today
          </span>
          <span className="text-blue-600 dark:text-blue-400 font-medium group-hover:underline">
            View Details →
          </span>
        </div>
      </div>
    </Link>
  );
};

export default StockCard;
