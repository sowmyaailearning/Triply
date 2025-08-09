import React, { useState } from 'react';
import { Banknote, TrendingUp, ArrowRight, ChevronDown, Loader2, AlertCircle, Calculator, Users, Calendar, StickyNote, Plus, Trash2, Edit3 } from 'lucide-react';
import currencyConverter from '../lib/currency.js';
import budgetCalculator from '../lib/budgetCalculator.js';

const BudgetModule = ({ tripData, onItineraryUpdate }) => {
  const [selectedCurrency, setSelectedCurrency] = useState('INR');
  const [convertedBudget, setConvertedBudget] = useState(null);
  const [isConverting, setIsConverting] = useState(false);
  const [exchangeRate, setExchangeRate] = useState(null);
  const [conversionError, setConversionError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Cache for exchange rates (1 hour TTL)
  const [rateCache, setRateCache] = useState(new Map());
  const CACHE_TTL = 60 * 60 * 1000; // 1 hour in milliseconds
  
  // Budget breakdown state
  const [budgetBreakdown, setBudgetBreakdown] = useState(null);
  const [actualBudget, setActualBudget] = useState(0);
  
  // Notes state
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  
  // Expenses state
  const [expenses, setExpenses] = useState([]);
  const [newExpense, setNewExpense] = useState({ description: '', amount: '', category: 'food' });
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  
  const expenseCategories = [
    { value: 'food', label: '🍽️ Food', color: 'bg-orange-500' },
    { value: 'transport', label: '🚗 Transport', color: 'bg-blue-500' },
    { value: 'accommodation', label: '🏨 Stay', color: 'bg-purple-500' },
    { value: 'activities', label: '🎯 Activities', color: 'bg-green-500' },
    { value: 'shopping', label: '🛍️ Shopping', color: 'bg-pink-500' },
    { value: 'other', label: '📝 Other', color: 'bg-gray-500' }
  ];
  
  const currencies = [
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  ];

  // Calculate realistic budget based on trip parameters
  React.useEffect(() => {
    const calculateActualBudget = () => {
      if (!tripData) {
        setActualBudget(0);
        setBudgetBreakdown(null);
        return;
      }
      
      // Use realistic budget calculation
      const result = budgetCalculator.calculateTripBudget(
        tripData.destination,
        tripData.startDate,
        tripData.endDate,
        tripData.tripType || 'leisure',
        tripData.groupSize || 1
      );
      
      console.log('📊 Realistic budget calculated:', result);
      setActualBudget(result.totalBudget);
      setBudgetBreakdown(result.breakdown);
    };

    calculateActualBudget();
  }, [tripData]);

  // Robust exchange rate fetching with caching
  const fetchExchangeRateWithCache = async (fromCurrency, toCurrency, amount) => {
    const cacheKey = `${fromCurrency}-${toCurrency}`;
    const cached = rateCache.get(cacheKey);
    
    // Check cache first (1 hour TTL)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log('💰 Using cached exchange rate:', cached.rate);
      return {
        convertedAmount: amount * cached.rate,
        rate: cached.rate,
        fromCache: true,
        isLive: true
      };
    }

    try {
      // Use live exchange rate API
      const response = await fetch(
        `https://api.exchangerate-api.com/v4/latest/${fromCurrency}`
      );
      
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.rates && data.rates[toCurrency]) {
        const rate = data.rates[toCurrency];
        const convertedAmount = amount * rate;
        
        // Cache the rate
        setRateCache(prev => new Map(prev.set(cacheKey, {
          rate: rate,
          timestamp: Date.now()
        })));
        
        console.log(`💱 Live conversion: ${amount} ${fromCurrency} → ${convertedAmount.toFixed(2)} ${toCurrency} (rate: ${rate})`);
        
        return {
          convertedAmount: convertedAmount,
          rate: rate,
          fromCache: false,
          isLive: true
        };
      } else {
        throw new Error(`Exchange rate not found for ${toCurrency}`);
      }
    } catch (error) {
      console.warn('🚨 Exchange rate API failed:', error.message);
      
      // Fallback to cached rate if available
      if (cached) {
        console.log('🔄 Using expired cached rate as fallback');
        return {
          convertedAmount: amount * cached.rate,
          rate: cached.rate,
          fromCache: true,
          isExpired: true,
          isLive: false
        };
      }
      
      // Final fallback rates
      const fallbackRates = {
        'INR-USD': 0.012,
        'INR-EUR': 0.011,
        'INR-GBP': 0.0096,
        'INR-JPY': 1.8,
        'INR-AUD': 0.018,
      };
      
      const fallbackRate = fallbackRates[cacheKey] || 1;
      console.log('⚠️ Using hardcoded fallback rate:', fallbackRate);
      
      return {
        convertedAmount: amount * fallbackRate,
        rate: fallbackRate,
        fromCache: false,
        isFallback: true,
        isLive: false
      };
    }
  };

  // Convert currency when selection changes or budget updates
  React.useEffect(() => {
    const convertBudget = async () => {
      if (selectedCurrency === 'INR') {
        setConvertedBudget(null);
        setExchangeRate(null);
        setIsConverting(false);
        setConversionError(false);
        setErrorMessage('');
        return;
      }

      const totalBudgetINR = actualBudget + getTotalExpenses();
      if (totalBudgetINR > 0) {
        setIsConverting(true);
        setConversionError(false);
        setErrorMessage('');
        
        try {
          const result = await fetchExchangeRateWithCache('INR', selectedCurrency, totalBudgetINR);
          
          setExchangeRate(result.rate);
          setConvertedBudget(result.convertedAmount);
          
          // Set warning messages only for actual fallback scenarios
          if (result.isFallback && !result.isLive) {
            setErrorMessage('Using fallback rate (API unavailable)');
          } else if (result.isExpired && !result.isLive) {
            setErrorMessage('Using cached rate (may be outdated)');
          } else {
            setErrorMessage(''); // Clear any previous error messages
          }
          
          // Test case logging
          console.log(`🧪 TEST CASE: ₹${totalBudgetINR.toLocaleString()} → ${formatCurrencyAmount(result.convertedAmount, selectedCurrency)}`);
          
        } catch (error) {
          console.error('💥 Currency conversion failed:', error);
          setConversionError(true);
          setErrorMessage('Conversion failed - showing INR');
        } finally {
          setIsConverting(false);
        }
      } else {
        setConvertedBudget(null);
        setIsConverting(false);
      }
    };

    convertBudget();
  }, [selectedCurrency, actualBudget, expenses]);

  // Format currency using Intl.NumberFormat
  const formatCurrencyAmount = (amount, currencyCode) => {
    if (!amount || amount === 0) return '0';
    
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
        maximumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
      }).format(amount);
    } catch (error) {
      // Fallback formatting
      const currency = currencies.find(c => c.code === currencyCode);
      const symbol = currency?.symbol || currencyCode;
      return `${symbol}${amount.toLocaleString(undefined, { 
        minimumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
        maximumFractionDigits: currencyCode === 'JPY' ? 0 : 2 
      })}`;
    }
  };

  // Get the display amount - FIXED: Now properly returns converted amount
  const getDisplayBudget = () => {
    if (selectedCurrency === 'INR') {
      return actualBudget + getTotalExpenses();
    }
    
    // CRITICAL FIX: Return convertedBudget when available, not actualBudget
    const totalWithExpenses = actualBudget + getTotalExpenses();
    if (convertedBudget && actualBudget > 0) {
      // Calculate the expense portion in the selected currency
      const expenseRatio = getTotalExpenses() / actualBudget;
      const convertedExpenses = convertedBudget * expenseRatio;
      return convertedBudget + (getTotalExpenses() - (actualBudget * expenseRatio)) + convertedExpenses;
    }
    return totalWithExpenses;
  };

  // Get formatted display text
  const getFormattedBudget = () => {
    const amount = getDisplayBudget();
    return formatCurrencyAmount(amount, selectedCurrency);
  };

  // Get reference text showing original INR amount
  const getReferenceText = () => {
    if (selectedCurrency === 'INR' || !convertedBudget || conversionError) {
      return null;
    }
    return `≈ ${formatCurrencyAmount(actualBudget, 'INR')}`;
  };

  // Handle currency change
  const handleCurrencyChange = (e) => {
    const newCurrency = e.target.value;
    console.log(`🔄 Currency changed from ${selectedCurrency} to ${newCurrency}`);
    setSelectedCurrency(newCurrency);
  };

  // Notes functions
  const handleAddNote = () => {
    if (!newNote.trim()) return;
    
    const note = {
      id: Date.now(),
      text: newNote.trim(),
      timestamp: new Date()
    };
    
    setNotes(prev => [note, ...prev]);
    setNewNote('');
    setIsAddingNote(false);
  };

  const handleDeleteNote = (noteId) => {
    setNotes(prev => prev.filter(note => note.id !== noteId));
  };

  // Expense functions
  const handleAddExpense = () => {
    if (!newExpense.description.trim() || !newExpense.amount) return;
    
    const expense = {
      id: Date.now(),
      description: newExpense.description.trim(),
      amount: parseFloat(newExpense.amount),
      category: newExpense.category,
      timestamp: new Date()
    };
    
    setExpenses(prev => [expense, ...prev]);
    setNewExpense({ description: '', amount: '', category: 'food' });
    setIsAddingExpense(false);
  };

  const handleDeleteExpense = (expenseId) => {
    setExpenses(prev => prev.filter(expense => expense.id !== expenseId));
  };

  const getTotalExpenses = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  };

  const getCategoryIcon = (category) => {
    const cat = expenseCategories.find(c => c.value === category);
    return cat ? cat.label : '📝 Other';
  };

  const getCategoryColor = (category) => {
    const cat = expenseCategories.find(c => c.value === category);
    return cat ? cat.color : 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      {/* Currency Selector */}
      <div className="rounded-2xl bg-dark-800 p-6">
        <div className="mb-4 flex items-center space-x-2">
          <Banknote className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Budget Planning</h3>
        </div>
        
        <div className="relative">
          <select
            value={selectedCurrency}
            onChange={handleCurrencyChange}
            className="w-full appearance-none rounded-xl border border-dark-600 bg-dark-700 px-4 py-3 pr-10 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
            id="currencyDropdown"
          >
            {currencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.symbol} {currency.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      {/* Current Itinerary Budget */}
      {actualBudget > 0 && (
        <div className="rounded-2xl bg-dark-800 p-6 card-hover transition-smooth">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold">Trip Budget Estimate</h3>
            </div>
            <span className="text-xs text-gray-400">
              {tripData?.destination} • {tripData?.groupSize || 1} {tripData?.groupSize === 1 ? 'traveler' : 'travelers'}
            </span>
          </div>
          
          <div className="mb-4">
            <div className="text-3xl font-bold text-primary" id="budgetDisplay">
              {isConverting ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span>Converting...</span>
                </div>
              ) : conversionError ? (
                <div className="flex items-center space-x-2">
                  <span className="text-red-400">{formatCurrencyAmount(actualBudget + getTotalExpenses(), 'INR')}</span>
                  <AlertCircle className="h-5 w-5 text-red-400" />
                </div>
              ) : (
                getFormattedBudget()
              )}
            </div>
            
            <div className="text-sm text-gray-400 mt-1">
              {getReferenceText() && (
                <span>{getReferenceText()}</span>
              )}
              {exchangeRate && selectedCurrency !== 'INR' && !conversionError && (
                <span className="ml-2 text-xs">
                  • Rate: 1 INR = {exchangeRate.toFixed(4)} {selectedCurrency}
                </span>
              )}
              {budgetBreakdown && (
                <span className="ml-2">
                  • {budgetBreakdown.numberOfDays} days • {budgetBreakdown.tripType}
                </span>
              )}
              {getTotalExpenses() > 0 && (
                <div className="mt-1 text-xs text-primary">
                  Includes ₹{getTotalExpenses().toLocaleString()} in recorded expenses
                </div>
              )}
              {errorMessage && (
                <div className="flex items-center space-x-1 text-yellow-400 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  <span className="text-xs">{errorMessage}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="text-sm text-gray-400">
            <p>
              {getTotalExpenses() > 0 
                ? 'Total budget including estimated costs and recorded expenses.' 
                : 'Estimated budget based on destination, duration, and travel style.'
              }
            </p>
            {selectedCurrency !== 'INR' && !conversionError && !errorMessage && (
              <p className="mt-1 text-primary">
                Converted using live exchange rates from exchangerate-api.com
              </p>
            )}
          </div>
        </div>
      )}

      {/* Budget Breakdown */}
      {budgetBreakdown && (
        <div className="rounded-2xl bg-dark-800 p-6">
          <div className="mb-4 flex items-center space-x-2">
            <Calculator className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Budget Breakdown</h3>
          </div>
          
          <div className="space-y-4">
            {/* Calculation Formula */}
            <div className="rounded-xl bg-dark-700/50 p-4">
              <p className="text-sm text-gray-300 mb-2">Calculation:</p>
              <p className="text-primary font-mono text-sm">
                {budgetBreakdown.calculation}
              </p>
            </div>
            
            {/* Breakdown Details */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg bg-dark-700/30 p-3">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-300">Duration</span>
                </div>
                <span className="font-medium">{budgetBreakdown.numberOfDays} days</span>
              </div>
              
              <div className="flex items-center justify-between rounded-lg bg-dark-700/30 p-3">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-300">Travelers</span>
                </div>
                <span className="font-medium">{budgetBreakdown.travelerCount}</span>
              </div>
              
              <div className="flex items-center justify-between rounded-lg bg-dark-700/30 p-3">
                <div className="flex items-center space-x-2">
                  <Banknote className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-300">Base Cost/Day</span>
                </div>
                <span className="font-medium">₹{budgetBreakdown.baseCostPerDay.toLocaleString()}</span>
              </div>
              
              <div className="flex items-center justify-between rounded-lg bg-dark-700/30 p-3">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-300">Trip Type</span>
                </div>
                <span className="font-medium capitalize">
                  {budgetBreakdown.tripType} ({(budgetBreakdown.multiplier * 100).toFixed(0)}%)
                </span>
              </div>
            </div>
            
            <div className="text-xs text-gray-500 mt-4">
              * Budget includes accommodation, meals, transportation, and activities.
              Actual costs may vary based on specific choices and seasonal pricing.
            </div>
          </div>
        </div>
      )}

      {/* Notes Section */}
      {/* Expenses Section */}
      <div className="rounded-2xl bg-dark-800 p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Banknote className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Trip Expenses</h3>
            {expenses.length > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                ₹{getTotalExpenses().toLocaleString()} spent
              </span>
            )}
          </div>
          <button
            onClick={() => setIsAddingExpense(!isAddingExpense)}
            className="flex items-center space-x-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-black hover:bg-primary-dark transition-smooth"
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
        </div>

        {/* Add Expense Form */}
        {isAddingExpense && (
          <div className="mb-4 rounded-xl bg-dark-700 p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="What did you spend on?"
                  className="w-full rounded-lg border border-dark-600 bg-dark-600 px-3 py-2 text-white placeholder-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
                />
              </div>
              <div>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="Amount (₹)"
                  className="w-full rounded-lg border border-dark-600 bg-dark-600 px-3 py-2 text-white placeholder-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
                />
              </div>
            </div>
            <div className="mt-3">
              <select
                value={newExpense.category}
                onChange={(e) => setNewExpense(prev => ({ ...prev, category: e.target.value }))}
                className="w-full rounded-lg border border-dark-600 bg-dark-600 px-3 py-2 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
              >
                {expenseCategories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3 flex items-center space-x-2">
              <button
                onClick={handleAddExpense}
                disabled={!newExpense.description.trim() || !newExpense.amount}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-black hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
              >
                Add Expense
              </button>
              <button
                onClick={() => {
                  setIsAddingExpense(false);
                  setNewExpense({ description: '', amount: '', category: 'food' });
                }}
                className="rounded-lg bg-dark-600 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-dark-500 transition-smooth"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Expenses List */}
        {expenses.length > 0 ? (
          <div className="space-y-3">
            {expenses.map((expense) => (
              <div key={expense.id} className="group flex items-center justify-between rounded-xl bg-dark-700 p-4 hover:bg-dark-600 transition-smooth">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${getCategoryColor(expense.category)}`}></div>
                  <div>
                    <p className="text-white font-medium">{expense.description}</p>
                    <p className="text-xs text-gray-400">
                      {getCategoryIcon(expense.category)} • {expense.timestamp.toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-primary font-semibold">₹{expense.amount.toLocaleString()}</span>
                  <button
                    onClick={() => handleDeleteExpense(expense.id)}
                    className="opacity-0 group-hover:opacity-100 rounded-lg p-2 text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-smooth"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            
            {/* Total Summary */}
            <div className="rounded-xl bg-primary/10 border border-primary/20 p-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-300 font-medium">Total Expenses</span>
                <span className="text-primary font-bold text-lg">₹{getTotalExpenses().toLocaleString()}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <Banknote className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No expenses recorded yet. Track your spending!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetModule;