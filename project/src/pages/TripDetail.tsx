import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import BudgetModule from '../components/BudgetModule';
import PlacesToVisit from '../components/PlacesToVisit';
import ItineraryCard from '../components/ItineraryCard';
import CalendarView from '../components/CalendarView';
import NotesTab from '../components/NotesTab';
import ShareTripModal from '../components/ShareTripModal';
import { Calendar, Banknote, MapPin, MessageSquare, LayoutGrid, Share2, ArrowLeft } from 'lucide-react';
import supabaseClient from '../lib/supabaseClient.js';

const TripDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [tripData, setTripData] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);

  // Load trip data from Supabase
  React.useEffect(() => {
    const fetchTripData = async () => {
      if (!id) {
        setError('No trip ID provided');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const trip = await supabaseClient.getTripWithItinerary(id);
        console.log('Fetched trip from Supabase:', trip);
        setTripData(trip);
        setError(null);
      } catch (error) {
        console.error('Error fetching trip:', error);
        setError('Failed to load trip data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTripData();
  }, [id, refreshKey]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your trip...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button 
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="px-4 py-2 bg-primary text-dark-900 rounded-lg hover:bg-primary-dark transition-smooth"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // No trip data
  if (!tripData) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">No trip data found</p>
        </div>
      </div>
    );
  }

  const handleItineraryUpdate = (updatedTripData) => {
    console.log('TripDetail: Received updated trip data:', updatedTripData);
    setTripData(updatedTripData);
    setRefreshKey(prev => prev + 1);
    // Switch to overview tab to show updated itinerary
    setActiveTab('overview');
    console.log('TripDetail: Switched to overview tab');
  };

  // Calculate total budget from actual itinerary activities
  const calculateTotalBudget = () => {
    if (!tripData?.itinerary?.days) {
      return 0;
    }
    
    let total = 0;
    tripData.itinerary.days.forEach(day => {
      if (day.activities) {
        day.activities.forEach(activity => {
          total += activity.cost || 0;
        });
      }
    });
    
    return total;
  };

  const totalBudget = calculateTotalBudget();
  const totalDays = tripData?.itinerary?.days?.length || 
    (tripData?.startDate && tripData?.endDate ? 
      Math.max(1, Math.ceil((new Date(tripData.endDate) - new Date(tripData.startDate)) / (1000 * 60 * 60 * 24))) : 2);
  const totalActivities = tripData?.itinerary?.days?.reduce((sum, day) => sum + (day.activities?.length || 0), 0) || 6;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'budget', label: 'Budget', icon: Banknote },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'notes', label: 'Notes', icon: MessageSquare },
  ];

  const mockItinerary = [
    ...(tripData?.itinerary?.days || [
      {
        day: 1,
        date: tripData?.startDate || '2024-03-15',
        activities: [
          { time: '09:00', name: `Arrival in ${tripData?.destination || 'Tokyo'}`, cost: 0 },
          { time: '12:00', name: 'Local Restaurant Lunch', cost: 1200 },
          { time: '15:00', name: 'City Center Walking Tour', cost: 800 },
        ]
      }
    ])
  ];

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Back Navigation */}
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-gray-400 hover:text-primary transition-smooth mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Home</span>
        </Link>

        {/* Trip Header */}
        <div className="mb-8 rounded-2xl bg-dark-800 p-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold font-poppins text-primary">
                {tripData?.destination || 'Your Trip'}
              </h1>
              <p className="text-gray-400">
                {tripData?.startDate && tripData?.endDate 
                  ? `${new Date(tripData.startDate).toLocaleDateString()} - ${new Date(tripData.endDate).toLocaleDateString()}`
                  : 'March 15-16, 2024'
                } • {tripData?.groupSize || 1} {tripData?.groupSize === 1 ? 'traveler' : 'travelers'} • {tripData?.tripType || 'leisure'} trip
              </p>
            </div>
            
            {/* Share Button */}
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center space-x-2 rounded-xl bg-primary px-4 py-2 text-black font-semibold btn-glow transition-smooth hover:bg-primary-dark"
            >
              <Share2 className="h-4 w-4" />
              <span>Share Trip</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8 grid grid-cols-4 gap-1 rounded-xl bg-dark-800 p-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center space-x-2 rounded-lg px-4 py-3 text-sm font-medium transition-smooth ${
                  activeTab === tab.id
                    ? 'bg-primary text-dark-900'
                    : 'text-gray-400 hover:bg-dark-700 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                  {mockItinerary.map((day) => (
                    <ItineraryCard key={day.day} day={day} />
                  ))}
                </div>
                <div className="space-y-6">
                  <div className="rounded-2xl bg-dark-800 p-6">
                    <h3 className="mb-4 text-xl font-semibold">Trip Summary</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total Days:</span>
                        <span>{totalDays} days</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Activities:</span>
                        <span>{totalActivities} planned</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Est. Budget:</span>
                        <span className="text-primary">₹{totalBudget.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'budget' && (
            <BudgetModule 
              tripData={tripData} 
              onItineraryUpdate={handleItineraryUpdate}
            />
          )}
          {activeTab === 'calendar' && <CalendarView tripData={tripData} />}
          {activeTab === 'notes' && <NotesTab tripData={tripData} />}
        </div>
        
        {/* Share Modal */}
        <ShareTripModal 
          tripData={tripData}
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
        />
      </div>
    </div>
  );
};

export default TripDetail;