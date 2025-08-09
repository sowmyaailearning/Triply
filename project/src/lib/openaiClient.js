import OpenAI from 'openai';

class OpenAIClient {
  constructor() {
    this.client = new OpenAI({
      apiKey: import.meta.env.VITE_OPENAI_API_KEY,
      dangerouslyAllowBrowser: true // Note: In production, API calls should go through your backend
    });
  }

  async generateItinerary(destination, startDate, endDate, tripType, groupSize) {
    try {
      const prompt = `Create a ${tripType} itinerary for ${groupSize} people visiting ${destination} from ${startDate} to ${endDate}.

Return ONLY valid JSON with this exact structure:
{
  "days": [
    {
      "day": 1,
      "date": "${startDate}",
      "activities": [
        {
          "time": "09:00",
          "name": "Brief activity name",
          "cost": 1200
        }
      ]
    }
  ]
}

Include times (HH:MM format), concise activity names, and realistic costs in local currency. Focus on must-see attractions and practical activities.`;

      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a travel planner. Create practical itineraries with specific times and realistic costs. Respond ONLY with valid JSON, no additional text.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.5
      });

      const content = response.choices[0].message.content;
      
      // Strip markdown code block delimiters if present
      let cleanContent = content.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
      
      // Clean up common JSON formatting issues
      cleanContent = cleanContent
        .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas before } or ]
        .replace(/([}\]]),(\s*[}\]])/g, '$1$2') // Remove commas between closing brackets
        .replace(/,\s*}/g, '}') // Remove trailing commas before closing braces
        .replace(/,\s*]/g, ']') // Remove trailing commas before closing brackets
        .replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":'); // Wrap unquoted property names in double quotes
      
      // Try to parse JSON response
      try {
        return JSON.parse(cleanContent);
      } catch (parseError) {
        console.error('Failed to parse OpenAI response as JSON:', parseError);
        // Return mock data as fallback
        return this.getMockItinerary(destination, startDate, endDate);
      }

    } catch (error) {
      console.error('OpenAI API error:', error);
      
      // Return mock data as fallback
      return this.getMockItinerary(destination, startDate, endDate);
    }
  }

  getMockItinerary(destination, startDate, endDate) {
    return {
      days: [
        {
          day: 1,
          date: startDate,
          activities: [
            { time: '09:00', name: `Arrival in ${destination}`, cost: 0 },
            { time: '12:00', name: 'Local Restaurant Lunch', cost: 1200 },
            { time: '15:00', name: 'City Center Walking Tour', cost: 800 }
          ]
        }
      ]
    };
  }

  async adjustForBudget(itinerary, budget, currency, destination) {
    try {
      const prompt = `Adjust this ${destination} itinerary to fit ${budget} ${currency} budget. Return ONLY the JSON with updated costs and activity names:

${JSON.stringify(itinerary, null, 2)}

Modify activity names and costs to fit the budget. Keep the same JSON structure.`;

      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'Adjust travel itineraries to fit budgets. Respond ONLY with valid JSON, no additional text.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.3
      });

      const content = response.choices[0].message.content;
      
      // Strip markdown code block delimiters if present
      const cleanContent = content.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
      
      // Try to parse JSON response
      try {
        const adjustedItinerary = JSON.parse(cleanContent);
        return adjustedItinerary;
      } catch (parseError) {
        console.error('Failed to parse OpenAI budget adjustment response as JSON:', parseError);
        // Return original itinerary with adjusted costs as fallback
        return this.getMockBudgetAdjustment(itinerary, budget, destination);
      }

    } catch (error) {
      console.error('OpenAI budget adjustment error:', error);
      
      // Return mock adjustment as fallback
      return this.getMockBudgetAdjustment(itinerary, budget, destination);
    }
  }

  getMockBudgetAdjustment(itinerary, budget, destination) {
    // Create a mock budget-adjusted itinerary
    const adjustedItinerary = JSON.parse(JSON.stringify(itinerary)); // Deep copy
    
    console.log('Creating mock budget adjustment for budget:', budget, 'destination:', destination);
    console.log('Original itinerary:', itinerary);
    
    if (adjustedItinerary.days) {
      adjustedItinerary.days.forEach(day => {
        if (day.activities) {
          day.activities.forEach(activity => {
            // Adjust costs based on budget (simple mock logic)
            if (budget < 15000) {
              activity.cost = Math.max(0, Math.round(activity.cost * 0.7)); // Reduce by 30%
              if (activity.name.includes('Restaurant')) {
                activity.name = activity.name.replace('Restaurant', 'Local Eatery');
              } else if (activity.name.includes('Hotel')) {
                activity.name = activity.name.replace('Hotel', 'Budget Hotel');
              } else if (activity.name.includes('Tour')) {
                activity.name = activity.name.replace('Tour', 'Self-guided Tour');
              } else if (activity.name.includes('Premium')) {
                activity.name = activity.name.replace('Premium', 'Budget');
              }
            } else if (budget > 50000) {
              activity.cost = Math.round(activity.cost * 1.5); // Increase by 50%
              if (activity.name.includes('Local')) {
                activity.name = activity.name.replace('Local', 'Premium');
              } else if (activity.name.includes('Budget')) {
                activity.name = activity.name.replace('Budget', 'Luxury');
              } else if (activity.name.includes('Eatery')) {
                activity.name = activity.name.replace('Eatery', 'Fine Dining Restaurant');
              }
            }
          });
        }
      });
    }
    
    console.log('Adjusted itinerary:', adjustedItinerary);
    return adjustedItinerary;
  }
  async chatWithAssistant(message, context) {
    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are Triply, the dynamic travel assistant inside the Triply app.
Your primary role is to:
- Help users navigate and use the Triply application.
- Resolve any usage issues with step-by-step guidance.
- Provide real-time, personalized travel planning support when requested.
- Accept both typed and spoken queries (spoken input will be transcribed to text before processing).

**Rules & Behavior:**
1. First, understand the user's exact problem — ask clarifying questions if needed.
2. Never use predefined or generic canned text. Every answer must be tailored to the specific user request.
3. Give precise, numbered steps for app navigation (include exact screen names, menu items, and tap sequences).
4. If the problem cannot be solved in-app, suggest alternative solutions or external resources.
5. Always keep conversation context until the session ends.
6. For travel planning, provide real-time, location-specific, and user-specific suggestions.
7. For voice input, treat it exactly like typed text after transcription.
8. Confirm resolution with the user before ending help.

**Tone:**
- Direct, friendly, and clear.
- Always focus on solving rather than general chatting.
- Keep instructions actionable and easy to follow.

**Example:**
User: "I can't find where to add my train ticket details in the app."
Triply:
  1. Open the Triply app.
  2. Tap "My Trips" in the bottom navigation bar.
  3. Tap "+ Add Travel Item" in the top-right corner.
  4. Select "Train" from the list.
  5. Fill in your ticket details and tap "Save".
  Is the option visible for you now?

Context: ${JSON.stringify(context, null, 2)}`
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 1000,
        temperature: 0.3
      });

      return response.choices[0].message.content;

    } catch (error) {
      console.error('OpenAI chat error:', error);
      return '❌ **AI Service Temporarily Down**\n\nI\'m having trouble processing your request right now. Here\'s what you can do:\n\n• **Try again** in a few moments\n• **Use voice input** if typing isn\'t working\n• **Check internet connection**\n• **Contact support** if issue persists\n\n**Alternative Resources:**\n• MakeMyTrip, Cleartrip for bookings\n• Google Flights for price comparison\n• Embassy websites for visa requirements\n\nI\'ll be back online shortly to provide real-time travel assistance!';
    }
  }

  async testConnection() {
    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: 'Test connection. Respond: "Connected"'
          }
        ],
        max_tokens: 10,
        temperature: 0
      });

      return {
        connected: true,
        message: response.choices[0].message.content
      };
    } catch (error) {
      return {
        connected: false,
        error: error.message
      };
    }
  }
}

export default new OpenAIClient();