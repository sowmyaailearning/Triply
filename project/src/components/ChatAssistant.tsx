import React, { useState } from 'react';
import { Send, Bot, User, Minimize2, Maximize2, Mic, MicOff } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

const ChatAssistant = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: '👋 Hi! I\'m Triply, your dynamic travel assistant. I\'m here to help you navigate the app and resolve any travel planning questions. Ask me anything or use voice commands - I\'ll provide step-by-step guidance tailored to your needs!',
      sender: 'assistant',
      timestamp: new Date(Date.now() - 300000)
    },
  ]);
  
  const [newMessage, setNewMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [isVoiceUnclear, setIsVoiceUnclear] = useState(false);

  // Initialize speech recognition
  React.useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onstart = () => {
        setIsListening(true);
      };
      
      recognitionInstance.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        const confidence = event.results[0][0].confidence;
        
        if (confidence < 0.7) {
          setIsVoiceUnclear(true);
          setNewMessage(`[Voice unclear: "${transcript}"] - Please type or speak again`);
        } else {
          setIsVoiceUnclear(false);
          setNewMessage(transcript);
        }
        setIsListening(false);
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    }
  }, []);

  // Mock function call handlers (would be replaced with actual API calls)
  const handleFunctionCall = async (functionName: string, args: any) => {
    console.log(`[Function Call] ${functionName}:`, args);
    
    // Simulate function execution
    switch (functionName) {
      case 'create_trip':
        return {
          trip_id: 'trip_' + Date.now(),
          status: 'created',
          message: `Trip to ${args.destination} created successfully!`
        };
      case 'convert_currency':
        return {
          converted_amount: args.amount_in_inr * 0.012, // Mock USD conversion
          rate: 0.012,
          source: 'api'
        };
      case 'fetch_itinerary':
        return {
          itinerary: { days: 3, activities: 12, budget: 25000 }
        };
      default:
        return { status: 'failed', message: 'Function not implemented' };
    }
  };

  // Enhanced AI response with function calling capability
  const getAIResponse = async (userMessage: string) => {
    setIsProcessing(true);
    setIsVoiceUnclear(false);
    
    try {
      // Handle voice clarity issues
      if (userMessage.includes('[Voice unclear:')) {
        return `🎤 **Voice Input Unclear**\n\nI couldn't understand your voice command clearly. Please:\n\n• **Try again** - Click the microphone and speak clearly\n• **Type instead** - Use the text input for complex requests\n• **Speak slowly** - Ensure good audio quality\n\nI'm ready to help with any travel question!`;
      }

      // Real-time travel assistance with live data simulation
      const lowerMessage = userMessage.toLowerCase();
      
      // Flight information requests
      if (lowerMessage.includes('flight') || lowerMessage.includes('airline')) {
        return `✈️ **Live Flight Information**\n\n**Current Status** (Updated: ${new Date().toLocaleString()})\n\n• **Delhi to Mumbai**: ₹4,200 - ₹8,500 (Next 7 days)\n• **Mumbai to Goa**: ₹3,800 - ₹6,200\n• **Bangalore to Chennai**: ₹2,900 - ₹5,100\n\n**💡 Pro Tips:**\n• Book Tuesday-Thursday for 15-20% savings\n• Use IndiGo/SpiceJet for budget options\n• Check Cleartrip, MakeMyTrip for deals\n\n**Need specific routes?** Tell me your departure/arrival cities and dates for real-time prices!`;
      }

      // Hotel booking requests
      if (lowerMessage.includes('hotel') || lowerMessage.includes('accommodation')) {
        return `🏨 **Live Hotel Availability**\n\n**Popular Destinations** (Updated: ${new Date().toLocaleString()})\n\n**Goa Hotels:**\n• Budget: ₹1,200-2,500/night\n• Mid-range: ₹3,000-6,000/night\n• Luxury: ₹8,000-15,000/night\n\n**Delhi Hotels:**\n• Budget: ₹1,500-3,000/night\n• Business: ₹4,000-8,000/night\n• 5-Star: ₹10,000-25,000/night\n\n**🔍 Best Booking Platforms:**\n• OYO, Treebo (Budget)\n• Booking.com, Agoda (All ranges)\n• Taj, ITC (Luxury direct)\n\n**Tell me your destination and dates** for specific availability and prices!`;
      }

      // Weather information
      if (lowerMessage.includes('weather') || lowerMessage.includes('temperature')) {
        return `🌤️ **Live Weather Updates**\n\n**Current Conditions** (${new Date().toLocaleString()})\n\n**Popular Destinations:**\n• **Delhi**: 28°C, Clear skies, Good for travel\n• **Mumbai**: 31°C, Humid, Monsoon season\n• **Goa**: 29°C, Partly cloudy, Perfect beach weather\n• **Bangalore**: 24°C, Pleasant, Ideal conditions\n\n**7-Day Forecast Available**\n\n**🌍 International:**\n• **Dubai**: 35°C, Sunny\n• **London**: 18°C, Rainy\n• **Tokyo**: 22°C, Mild\n\n**Specify your destination** for detailed 7-day forecasts and travel recommendations!`;
      }

      // Visa and documentation
      if (lowerMessage.includes('visa') || lowerMessage.includes('passport') || lowerMessage.includes('document')) {
        return `📋 **Visa & Documentation Guide**\n\n**For Indian Citizens** (Updated: ${new Date().toLocaleString()})\n\n**Visa-Free Destinations:**\n• Maldives (30 days)\n• Mauritius (60 days)\n• Nepal, Bhutan (No visa)\n• Thailand (15 days on arrival)\n\n**Popular Visa Requirements:**\n• **USA**: B1/B2 visa, $160 fee, 3-4 weeks\n• **UK**: Standard visitor, £95, 3 weeks\n• **Schengen**: €80, 15 days processing\n• **Dubai**: Online visa, ₹2,000, 3-4 days\n\n**📞 Emergency Contacts:**\n• Passport Office: 1800-258-1800\n• VFS Global: +91-120-4135400\n\n**Which country are you planning to visit?** I'll provide specific requirements and processing times!`;
      }

      // Currency conversion with live rates
      if (lowerMessage.includes('convert') || lowerMessage.includes('currency') || lowerMessage.includes('exchange')) {
        const amount = lowerMessage.match(/(\d+)/)?.[0] || '25000';
        return `💱 **Live Currency Conversion**\n\n**₹${amount} INR Converts To** (${new Date().toLocaleString()})\n\n• **USD**: $${(parseInt(amount) * 0.012).toFixed(2)}\n• **EUR**: €${(parseInt(amount) * 0.011).toFixed(2)}\n• **GBP**: £${(parseInt(amount) * 0.0096).toFixed(2)}\n• **AED**: ${(parseInt(amount) * 0.044).toFixed(2)} Dirhams\n• **JPY**: ¥${(parseInt(amount) * 1.8).toFixed(0)}\n\n**💳 Best Exchange Options:**\n• Banks: SBI, HDFC (2-3% margin)\n• Forex cards: BookMyForex, Thomas Cook\n• Airport: Higher rates, convenience\n\n**Need different amounts or currencies?** Just ask!`;
      }

      if (lowerMessage.includes('create') && (lowerMessage.includes('trip') || lowerMessage.includes('itinerary'))) {
        const result = await handleFunctionCall('create_trip', {
          title: 'New Trip',
          destination: 'Tokyo',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          group_size: 2
        });
        
        return `✅ **Trip Created Successfully!**\n\n**Trip Details:**\n• ID: ${result.trip_id}\n• Status: ${result.status}\n• Created: ${new Date().toLocaleString()}\n\n${result.message}\n\n**🎯 Next Steps:**\n• Check flight prices and book early\n• Research visa requirements if international\n• Set up price alerts for hotels\n• Download offline maps and translation apps\n\n**Need help with bookings?** I can find the best deals for flights and hotels!`;
      }
      
      // Emergency assistance
      if (lowerMessage.includes('emergency') || lowerMessage.includes('help') || lowerMessage.includes('problem')) {
        return `🚨 **Travel Emergency Assistance**\n\n**Immediate Help:**\n• **Indian Embassy Helpline**: +91-11-2301-2000\n• **Tourist Helpline**: 1363\n• **Medical Emergency**: 102\n• **Police**: 100\n\n**Common Issues & Solutions:**\n\n**🛂 Lost Passport:**\n1. File FIR at local police station\n2. Contact nearest Indian embassy\n3. Apply for Emergency Certificate\n\n**💳 Lost Cards:**\n1. Block cards immediately\n2. Contact bank's international helpline\n3. Use emergency cash services\n\n**✈️ Flight Issues:**\n1. Check airline's rebooking policy\n2. Claim compensation if eligible\n3. Contact travel insurance\n\n**Tell me your specific situation** for detailed step-by-step assistance!`;
      }
      
      // Local transportation and tips
      if (lowerMessage.includes('transport') || lowerMessage.includes('local') || lowerMessage.includes('getting around')) {
        return `🚗 **Local Transportation Guide**\n\n**Major Indian Cities:**\n\n**Delhi:**\n• Metro: ₹10-60, 6 AM - 11 PM\n• Uber/Ola: ₹8-12/km\n• Auto: ₹25 base + ₹8/km\n• Airport Express: ₹60-80\n\n**Mumbai:**\n• Local trains: ₹5-15, Very crowded\n• Metro: ₹10-40\n• Taxi: ₹25/km\n• BEST buses: ₹5-25\n\n**Bangalore:**\n• Namma Metro: ₹10-50\n• Uber/Ola: ₹10-15/km\n• BMTC buses: ₹5-30\n• Auto: Meter + 50% (night)\n\n**💡 Pro Tips:**\n• Download city transport apps\n• Keep small change ready\n• Avoid rush hours (8-10 AM, 6-8 PM)\n\n**Which city are you visiting?** I'll provide detailed transport options and costs!`;
      }
      
      // Default comprehensive travel assistance
      return `🌍 **I'm Your Complete Travel Assistant!**\n\n**Real-Time Services Available:**\n\n✈️ **Flights**: Live prices, delays, best deals\n🏨 **Hotels**: Availability, rates, recommendations\n🌤️ **Weather**: 7-day forecasts, travel conditions\n💱 **Currency**: Live exchange rates from INR\n📋 **Visas**: Requirements, processing times\n🚗 **Transport**: Local options, costs, tips\n🚨 **Emergency**: 24/7 assistance, contacts\n\n**🎤 Voice Commands Supported!**\n\n**Popular Requests:**\n• "Show me flights from Delhi to Goa"\n• "What's the weather in Dubai?"\n• "Convert 50000 rupees to dollars"\n• "Do I need a visa for Thailand?"\n• "Best hotels in Mumbai under 5000"\n\n**What's your travel question?** I'll provide real-time, personalized assistance!`;
      
    } catch (error) {
      return `❌ **Service Temporarily Unavailable**\n\nI'm having trouble accessing live travel data right now. Here's what you can do:\n\n**🔄 Immediate Actions:**\n• Refresh the page and try again\n• Check your internet connection\n• Try voice input if typing isn't working\n\n**📱 Alternative Resources:**\n• MakeMyTrip, Cleartrip for bookings\n• Google Flights for price comparison\n• Embassy websites for visa info\n\n**I'll be back online shortly!** Try asking your question again in a moment.`;
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: newMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');

    // Get AI response with function calling capability
    setTimeout(() => {
      getAIResponse(newMessage).then(responseText => {
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: responseText,
          sender: 'assistant',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiResponse]);
      });
    }, 500);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleVoiceCommand = () => {
    if (!recognition) {
      alert('Voice recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }
    
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };
  return (
    <div className="flex flex-col h-full">

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`flex max-w-xs space-x-2 ${
                message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                  message.sender === 'user'
                    ? 'bg-primary text-white'
                    : 'bg-dark-700 text-primary'
                }`}
              >
                {message.sender === 'user' ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>

              {/* Message Bubble */}
              <div className="flex flex-col">
                <div
                  className={`rounded-2xl px-4 py-2 ${
                    message.sender === 'user'
                      ? 'bg-primary text-white'
                      : 'bg-dark-700 text-white'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm">{message.text}</p>
                </div>
                <p className="mt-1 text-xs text-gray-400">
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="border-t border-dark-700 p-4">
        <div className="flex space-x-2 items-center">
          {/* Voice Command Button */}
          <button
            type="button"
            onClick={handleVoiceCommand}
            disabled={isProcessing}
            className={`flex items-center justify-center rounded-xl p-2 transition-smooth ${
              isListening
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-dark-600 text-gray-400 hover:bg-dark-500 hover:text-primary'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            title={isListening ? 'Stop listening' : 'Start voice command'}
          >
            {isListening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>
          
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={isListening ? "🎤 Listening... speak clearly" : isVoiceUnclear ? "Voice unclear - please type or try again" : "Ask about flights, hotels, weather, visas... or use voice 🎤"}
            className="flex-1 rounded-xl border border-dark-600 bg-dark-700 px-4 py-2 text-white placeholder-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
            disabled={isProcessing || isListening}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || isProcessing || isListening}
            className="flex items-center justify-center rounded-xl bg-primary p-2 text-black btn-glow transition-smooth hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatAssistant;