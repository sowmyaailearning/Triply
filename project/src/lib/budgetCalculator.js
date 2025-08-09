// Budget Calculator - Realistic trip cost estimation
// Based on destination, duration, trip type, and traveler count

class BudgetCalculator {
  constructor() {
    // Mock cost-per-day data (INR) - will be replaced with live API
    this.costPerDayData = {
      // India
      'goa': 3500,
      'delhi': 4000,
      'mumbai': 4500,
      'bangalore': 3800,
      'kerala': 3200,
      'rajasthan': 3600,
      'himachal pradesh': 3000,
      'uttarakhand': 2800,
      'kashmir': 4200,
      'agra': 3400,
      
      // International - Popular destinations
      'tokyo': 8500,
      'japan': 8500,
      'paris': 9200,
      'france': 9200,
      'london': 10500,
      'uk': 10500,
      'united kingdom': 10500,
      'new york': 11000,
      'usa': 9500,
      'united states': 9500,
      'dubai': 7500,
      'uae': 7500,
      'singapore': 6800,
      'thailand': 4200,
      'bangkok': 4200,
      'bali': 3800,
      'indonesia': 3800,
      'malaysia': 4000,
      'vietnam': 3500,
      'nepal': 2500,
      'sri lanka': 3000,
      'maldives': 12000,
      'australia': 9800,
      'sydney': 10200,
      'melbourne': 9500,
      'canada': 8800,
      'toronto': 9200,
      'vancouver': 9000,
      'germany': 8500,
      'berlin': 8200,
      'italy': 8000,
      'rome': 8500,
      'spain': 7500,
      'barcelona': 7800,
      'netherlands': 9000,
      'amsterdam': 9200,
      'switzerland': 12500,
      'norway': 11500,
      'sweden': 10200,
      'south korea': 7200,
      'seoul': 7500,
      'china': 5500,
      'beijing': 6000,
      'hong kong': 8200,
      'taiwan': 6500,
      'philippines': 3200,
      'egypt': 4500,
      'turkey': 5200,
      'greece': 7000,
      'portugal': 6800,
      'brazil': 5500,
      'argentina': 5800,
      'chile': 6200,
      'peru': 4800,
      'mexico': 5200,
      'costa rica': 6000,
      'south africa': 5500,
      'morocco': 4200,
      'kenya': 5800,
      'tanzania': 6200,
      'botswana': 8500,
      'new zealand': 9200,
      'fiji': 7500,
      'russia': 6500,
      'iceland': 11000,
      'croatia': 6800,
      'czech republic': 5500,
      'poland': 4800,
      'hungary': 5200,
      'austria': 8800,
      'belgium': 8500,
      'denmark': 10500,
      'finland': 9800,
      'ireland': 9200,
      'scotland': 9500,
      'wales': 8800,
      'israel': 8500,
      'jordan': 6500,
      'lebanon': 6800,
      'oman': 7200,
      'qatar': 8500,
      'saudi arabia': 7800,
      'kuwait': 7500,
      'bahrain': 7000,
      'iran': 4500,
      'uzbekistan': 3800,
      'kazakhstan': 4200,
      'georgia': 4000,
      'armenia': 3500,
      'azerbaijan': 4200,
      'mongolia': 5500,
      'myanmar': 3200,
      'cambodia': 3000,
      'laos': 2800,
      'bhutan': 8500,
      'afghanistan': 3500,
      'pakistan': 2800,
      'bangladesh': 2500,
      'madagascar': 4500,
      'mauritius': 8500,
      'seychelles': 12000,
      'reunion': 9500,
      'zimbabwe': 4800,
      'zambia': 4500,
      'namibia': 6200,
      'ghana': 4200,
      'nigeria': 4500,
      'senegal': 4800,
      'mali': 3800,
      'burkina faso': 3500,
      'ivory coast': 4500,
      'cameroon': 4200,
      'gabon': 6500,
      'congo': 5200,
      'central african republic': 4800,
      'chad': 4500,
      'sudan': 3800,
      'ethiopia': 3200,
      'eritrea': 3500,
      'djibouti': 5500,
      'somalia': 3800,
      'uganda': 3500,
      'rwanda': 4200,
      'burundi': 3200,
      'malawi': 3000,
      'mozambique': 3800,
      'swaziland': 4500,
      'lesotho': 3500,
      'libya': 4800,
      'tunisia': 4200,
      'algeria': 4000,
      'western sahara': 3800,
      'mauritania': 3500,
      'cape verde': 5500,
      'guinea-bissau': 3200,
      'guinea': 3000,
      'sierra leone': 3200,
      'liberia': 3500,
      'togo': 3800,
      'benin': 3500,
      'niger': 3200,
      'gambia': 3800,
      'equatorial guinea': 6500,
      'sao tome and principe': 4500,
      'comoros': 4200,
      'mayotte': 6500,
      'saint helena': 8500,
      'ascension island': 9500,
      'tristan da cunha': 12000
    };

    // Trip type multipliers
    this.tripTypeMultipliers = {
      'leisure': 1.0,        // Base rate
      'business': 1.2,       // +20%
      'adventure': 1.15,     // +15%
      'luxury': 1.5,         // +50%
      'budget': 0.8,         // -20%
      'family': 1.1,         // +10%
      'solo': 0.9,           // -10%
      'romantic': 1.3,       // +30%
      'backpacking': 0.7,    // -30%
      'honeymoon': 1.4       // +40%
    };
  }

  // Get base cost per day for destination
  getBaseCostPerDay(destination) {
    if (!destination) return 4000; // Default fallback

    const destinationLower = destination.toLowerCase().trim();
    
    // Direct match first
    if (this.costPerDayData[destinationLower]) {
      return this.costPerDayData[destinationLower];
    }

    // Partial matching for complex destination names
    for (const [key, cost] of Object.entries(this.costPerDayData)) {
      if (destinationLower.includes(key) || key.includes(destinationLower)) {
        return cost;
      }
    }

    // Country-based fallback
    const countryKeywords = {
      'india': 3500,
      'japan': 8500,
      'france': 9200,
      'uk': 10500,
      'usa': 9500,
      'uae': 7500,
      'thailand': 4200,
      'indonesia': 3800,
      'australia': 9800,
      'canada': 8800,
      'germany': 8500,
      'italy': 8000,
      'spain': 7500,
      'netherlands': 9000,
      'switzerland': 12500
    };

    for (const [country, cost] of Object.entries(countryKeywords)) {
      if (destinationLower.includes(country)) {
        return cost;
      }
    }

    // Default for unknown destinations
    console.warn(`Unknown destination: ${destination}, using default cost`);
    return 4000;
  }

  // Calculate total trip budget
  calculateTripBudget(destination, startDate, endDate, tripType = 'leisure', travelerCount = 1) {
    try {
      // Calculate number of days
      const start = new Date(startDate);
      const end = new Date(endDate);
      const timeDiff = end.getTime() - start.getTime();
      const numberOfDays = Math.max(1, Math.ceil(timeDiff / (1000 * 3600 * 24)));

      // Get base cost per day
      const baseCostPerDay = this.getBaseCostPerDay(destination);

      // Get trip type multiplier
      const tripTypeKey = tripType.toLowerCase().replace(/[^a-z]/g, '');
      const multiplier = this.tripTypeMultipliers[tripTypeKey] || 1.0;

      // Calculate adjusted cost per day
      const adjustedCostPerDay = Math.round(baseCostPerDay * multiplier);

      // Calculate total budget
      const totalBudget = adjustedCostPerDay * numberOfDays * travelerCount;

      // Return detailed breakdown
      return {
        totalBudget,
        breakdown: {
          destination,
          numberOfDays,
          travelerCount,
          baseCostPerDay,
          tripType,
          multiplier,
          adjustedCostPerDay,
          calculation: `₹${adjustedCostPerDay.toLocaleString()} × ${numberOfDays} days × ${travelerCount} travelers`
        }
      };

    } catch (error) {
      console.error('Budget calculation error:', error);
      
      // Fallback calculation
      return {
        totalBudget: 8000, // 2 days × ₹4000 default
        breakdown: {
          destination: destination || 'Unknown',
          numberOfDays: 2,
          travelerCount: 1,
          baseCostPerDay: 4000,
          tripType: 'leisure',
          multiplier: 1.0,
          adjustedCostPerDay: 4000,
          calculation: 'Fallback calculation due to error'
        }
      };
    }
  }

  // Get all supported destinations (for autocomplete/suggestions)
  getSupportedDestinations() {
    return Object.keys(this.costPerDayData).map(dest => 
      dest.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ')
    ).sort();
  }

  // Get trip type options with descriptions
  getTripTypeOptions() {
    return [
      { value: 'leisure', label: 'Leisure & Sightseeing', multiplier: '1.0x' },
      { value: 'business', label: 'Business Travel', multiplier: '1.2x' },
      { value: 'adventure', label: 'Adventure & Outdoor', multiplier: '1.15x' },
      { value: 'luxury', label: 'Luxury Experience', multiplier: '1.5x' },
      { value: 'budget', label: 'Budget-Friendly', multiplier: '0.8x' },
      { value: 'family', label: 'Family Vacation', multiplier: '1.1x' },
      { value: 'solo', label: 'Solo Adventure', multiplier: '0.9x' },
      { value: 'romantic', label: 'Romantic Getaway', multiplier: '1.3x' },
      { value: 'backpacking', label: 'Backpacking', multiplier: '0.7x' },
      { value: 'honeymoon', label: 'Honeymoon', multiplier: '1.4x' }
    ];
  }

  // Update cost data (for future API integration)
  updateCostData(newCostData) {
    this.costPerDayData = { ...this.costPerDayData, ...newCostData };
  }

  // Test the calculator with sample data
  testCalculator() {
    const testCases = [
      { destination: 'Goa', startDate: '2024-03-15', endDate: '2024-03-18', tripType: 'leisure', travelers: 2 },
      { destination: 'Tokyo, Japan', startDate: '2024-04-01', endDate: '2024-04-07', tripType: 'luxury', travelers: 1 },
      { destination: 'Paris, France', startDate: '2024-05-10', endDate: '2024-05-15', tripType: 'romantic', travelers: 2 },
      { destination: 'Unknown City', startDate: '2024-06-01', endDate: '2024-06-03', tripType: 'budget', travelers: 1 }
    ];

    console.log('🧪 Budget Calculator Test Results:');
    testCases.forEach((testCase, index) => {
      const result = this.calculateTripBudget(
        testCase.destination,
        testCase.startDate,
        testCase.endDate,
        testCase.tripType,
        testCase.travelers
      );
      console.log(`Test ${index + 1}:`, result);
    });
  }
}

export default new BudgetCalculator();