import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Users, Plus, Trash2, ArrowLeft } from 'lucide-react';
import supabaseClient from '../lib/supabaseClient.js';

const MyTrips = () => {
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setIsLoading(true);
      const userTrips = await supabaseClient.getUserTrips();
      setTrips(userTrips);
      setError(null);
    } catch (error) {
      console.error('Error fetching trips:', error);
      setError('Failed to load trips');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTrip = async (tripId) => {
    if (!confirm('Are you sure you want to delete this trip?')) return;
    
    try {
      await supabaseClient.deleteTrip(tripId);
      setTrips(trips.filter(trip => trip.id !== tripId));
    } catch (error) {
      console.error('Error deleting trip:', error);
      alert('Failed to delete trip');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateDays = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your trips...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900 py-8 px-6">
      <div className="mx-auto max-w-6xl">
        {/* Back Navigation */}
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-gray-400 hover:text-primary transition-smooth mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Home</span>
        </Link>

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-poppins text-primary mb-2">
              My Trips
            </h1>
            <p className="text-gray-400">
              {trips.length} {trips.length === 1 ? 'trip' : 'trips'} planned
            </p>
          </div>
          
          <Link
            to="/trips/new"
            className="flex items-center space-x-2 rounded-xl bg-primary px-6 py-3 text-black font-semibold btn-glow transition-smooth hover:bg-primary-dark"
          >
            <Plus className="h-5 w-5" />
            <span>New Trip</span>
          </Link>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 rounded-xl bg-red-900/20 border border-red-500/30 p-4 text-center">
            <p className="text-red-400">{error}</p>
            <button 
              onClick={fetchTrips}
              className="mt-2 text-primary hover:text-primary-dark transition-smooth"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Trips Grid */}
        {trips.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <div
                key={trip.id}
                className="group relative rounded-2xl bg-dark-800 p-6 card-hover transition-smooth"
              >
                {/* Delete Button */}
                <button
                  onClick={() => handleDeleteTrip(trip.id)}
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 rounded-lg p-2 text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-smooth"
                  title="Delete trip"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                {/* Trip Content */}
                <Link to={`/trips/${trip.id}`} className="block">
                  {/* Destination */}
                  <div className="mb-4">
                    <h3 className="text-xl font-semibold text-white group-hover:text-primary transition-smooth mb-1">
                      {trip.destination}
                    </h3>
                    <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary capitalize">
                      {trip.trip_type || 'leisure'}
                    </span>
                  </div>

                  {/* Trip Details */}
                  <div className="space-y-3 text-sm text-gray-400">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span>
                        {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-primary" />
                      <span>
                        {trip.group_size || 1} {trip.group_size === 1 ? 'traveler' : 'travelers'}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>
                        {calculateDays(trip.start_date, trip.end_date)} days
                      </span>
                    </div>
                  </div>

                  {/* Created Date */}
                  <div className="mt-4 pt-4 border-t border-dark-700">
                    <p className="text-xs text-gray-500">
                      Created {new Date(trip.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16">
            <div className="mx-auto mb-6 w-24 h-24 rounded-full bg-dark-800 flex items-center justify-center">
              <MapPin className="h-12 w-12 text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">
              No trips yet
            </h3>
            <p className="text-gray-500 mb-6">
              Start planning your next adventure!
            </p>
            <Link
              to="/trips/new"
              className="inline-flex items-center space-x-2 rounded-xl bg-primary px-6 py-3 text-black font-semibold btn-glow transition-smooth hover:bg-primary-dark"
            >
              <Plus className="h-5 w-5" />
              <span>Create Your First Trip</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTrips;