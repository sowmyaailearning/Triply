import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, Users, Clock, DollarSign, ExternalLink, ArrowLeft } from 'lucide-react';
import supabaseClient from '../lib/supabaseClient.js';

const SharedTrip = () => {
  const { id } = useParams();
  const [tripData, setTripData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSharedTrip = async () => {
      if (!id) {
        setError('No trip ID provided');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const trip = await supabaseClient.getTripWithItinerary(id);
        setTripData(trip);
        setError(null);
      } catch (error) {
        console.error('Error fetching shared trip:', error);
        setError('Trip not found or not available for sharing');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSharedTrip();
  }, [id]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-400">Loading shared trip...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !tripData) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-8 w-8 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Trip Not Found</h1>
          <p className="text-gray-400 mb-6">
            {error || 'This trip may have been removed or is not available for sharing.'}
          </p>
          <a
            href="/"
            className="inline-flex items-center space-x-2 rounded-xl bg-primary px-6 py-3 text-black font-semibold hover:bg-primary-dark transition-smooth"
          >
            <span>Plan Your Own Trip</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    );
  }

  const calculateTotalBudget = () => {
    if (!tripData?.itinerary?.days) return 0;
    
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
  const totalDays = tripData?.itinerary?.days?.length || 0;
  const totalActivities = tripData?.itinerary?.days?.reduce((sum, day) => sum + (day.activities?.length || 0), 0) || 0;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Back Navigation */}
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-gray-400 hover:text-primary transition-smooth mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Home</span>
        </Link>

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center space-x-2 rounded-full bg-primary/10 px-4 py-2 text-primary text-sm font-medium mb-4">
            <MapPin className="h-4 w-4" />
            <span>Shared Trip Itinerary</span>
          </div>
          <h1 className="text-4xl font-bold font-poppins text-primary mb-2">
            {tripData.destination}
          </h1>
          <p className="text-gray-400 text-lg">
            {formatDate(tripData.startDate)} - {formatDate(tripData.endDate)}
          </p>
        </div>

        {/* Trip Summary */}
        <div className="mb-8 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl bg-dark-800 p-6 text-center">
            <Calendar className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">{totalDays}</div>
            <div className="text-sm text-gray-400">Days</div>
          </div>
          
          <div className="rounded-2xl bg-dark-800 p-6 text-center">
            <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">{totalActivities}</div>
            <div className="text-sm text-gray-400">Activities</div>
          </div>
          
          <div className="rounded-2xl bg-dark-800 p-6 text-center">
            <DollarSign className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">₹{totalBudget.toLocaleString()}</div>
            <div className="text-sm text-gray-400">Est. Budget</div>
          </div>
        </div>

        {/* Trip Details */}
        <div className="mb-8 rounded-2xl bg-dark-800 p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center space-x-3">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <div className="text-sm text-gray-400">Travelers</div>
                <div className="font-medium text-white">{tripData.groupSize || 1}</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <MapPin className="h-5 w-5 text-primary" />
              <div>
                <div className="text-sm text-gray-400">Trip Type</div>
                <div className="font-medium text-white capitalize">{tripData.tripType || 'leisure'}</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <div className="text-sm text-gray-400">Duration</div>
                <div className="font-medium text-white">{totalDays} days</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <DollarSign className="h-5 w-5 text-primary" />
              <div>
                <div className="text-sm text-gray-400">Avg/Day</div>
                <div className="font-medium text-white">₹{Math.round(totalBudget / Math.max(totalDays, 1)).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Itinerary */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold font-poppins text-white">Day-by-Day Itinerary</h2>
          
          {tripData.itinerary?.days?.map((day) => (
            <div key={day.day} className="rounded-2xl bg-dark-800 p-6">
              {/* Day Header */}
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-primary">
                    Day {day.day}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {new Date(day.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
                <div className="text-primary font-semibold">
                  ₹{day.activities?.reduce((sum, activity) => sum + (activity.cost || 0), 0).toLocaleString()}
                </div>
              </div>

              {/* Activities */}
              <div className="space-y-4">
                {day.activities?.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-4 rounded-xl bg-dark-700 p-4"
                  >
                    {/* Time */}
                    <div className="flex items-center space-x-1 text-primary">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm font-medium">{activity.time}</span>
                    </div>

                    {/* Activity Details */}
                    <div className="flex-1">
                      <h4 className="font-medium text-white mb-1">
                        {activity.name}
                      </h4>
                      <div className="flex items-center space-x-3 text-sm text-gray-400">
                        {activity.cost > 0 ? (
                          <span className="text-primary font-medium">
                            ₹{activity.cost.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-green-400 font-medium">
                            Free
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-12 rounded-2xl bg-gradient-to-r from-primary/10 to-primary-dark/10 border border-primary/20 p-8 text-center">
          <h3 className="text-2xl font-bold text-white mb-2">Love this itinerary?</h3>
          <p className="text-gray-400 mb-6">Create your own personalized travel plans with Triply</p>
          <a
            href="/"
            className="inline-flex items-center space-x-2 rounded-xl bg-primary px-6 py-3 text-black font-semibold btn-glow transition-smooth hover:bg-primary-dark"
          >
            <span>Start Planning Your Trip</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default SharedTrip;