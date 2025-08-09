// Currency Conversion Utilities
// TODO: Connect to currency API once API key is provided

class CurrencyConverter {
  constructor() {
    this.apiKey = process.env.CURRENCY_API_KEY;
    this.baseUrl = 'https://api.exchangerate-api.com/v4/latest';
    this.cacheDuration = 3600000; // 1 hour in milliseconds
    this.cache = new Map();
  }

  async getExchangeRates(baseCurrency = 'USD') {
    // Check cache first
    const cacheKey = `rates-${baseCurrency}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheDuration) {
      return cached.data;
    }

    try {
      // TODO: Implement actual API call
      /*
      const response = await fetch(`${this.baseUrl}/${baseCurrency}`);
      const data = await response.json();
      
      // Cache the results
      this.cache.set(cacheKey, {
        data: data.rates,
        timestamp: Date.now()
      });
      
      return data.rates;
      */

      // Mock exchange rates for development
      const mockRates = {
        USD: 1.0,
        EUR: 0.92,
        GBP: 0.80,
        INR: 83.2,
        JPY: 149.5,
        CAD: 1.35,
        AUD: 1.52
      };

      // Cache mock data
      this.cache.set(cacheKey, {
        data: mockRates,
        timestamp: Date.now()
      });

      return mockRates;
    } catch (error) {
      console.error('Currency API error:', error);
      
      // Return cached data if available, otherwise return mock rates
      const fallback = this.cache.get(cacheKey);
      return fallback?.data || {
        USD: 1.0,
        EUR: 0.92,
        INR: 83.2
      };
    }
  }

  async convertCurrency(amount, fromCurrency, toCurrency) {
    try {
      const rates = await this.getExchangeRates(fromCurrency);
      const rate = rates[toCurrency];
      
      if (!rate) {
        throw new Error(`Conversion rate not found for ${toCurrency}`);
      }
      
      return {
        originalAmount: amount,
        originalCurrency: fromCurrency,
        convertedAmount: Math.round(amount * rate * 100) / 100,
        convertedCurrency: toCurrency,
        exchangeRate: rate,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Currency conversion error:', error);
      throw error;
    }
  }

  formatCurrency(amount, currency) {
    const formatters = {
      USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
      EUR: new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }),
      GBP: new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }),
      INR: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }),
      JPY: new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }),
    };

    const formatter = formatters[currency] || formatters.USD;
    return formatter.format(amount);
  }

  getSupportedCurrencies() {
    return [
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: '€' },
      { code: 'GBP', name: 'British Pound', symbol: '£' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' }
    ];
  }

  clearCache() {
    this.cache.clear();
  }
}

export default new CurrencyConverter();