import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, Calendar, Users, Plane, ArrowLeft } from 'lucide-react';
import openaiClient from '../lib/openaiClient.js';
import supabaseClient from '../lib/supabaseClient.js';

const NewTrip = () => {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    tripType: 'leisure',
    groupSize: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.destination || !formData.startDate || !formData.endDate) {
      alert('Please fill in all required fields.');
      return;
    }

    // Validate dates
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    if (endDate <= startDate) {
      alert('End date must be after start date.');
      return;
    }

    setIsGenerating(true);
    
    try {
      // Generate itinerary with actual form data
      const itinerary = await openaiClient.generateItinerary(
        formData.destination,
        formData.startDate,
        formData.endDate,
        formData.tripType,
        formData.groupSize
      );
      
      console.log('🎯 Generated itinerary for', formData.destination, ':', itinerary);
      
      // Save to Supabase database
      console.log('💾 Saving to Supabase...');
      const savedTrip = await supabaseClient.saveCompleteItinerary(formData, itinerary);
      console.log('✅ Saved trip to Supabase:', savedTrip);
      
      // Navigate to trip detail page with Supabase ID
      navigate(`/trips/${savedTrip.id}`);
    } catch (error) {
      console.error('❌ Error generating trip:', error);
      
      // Show specific error message
      if (error.message.includes('Supabase not properly configured')) {
        alert('❌ Database connection error. Please check your Supabase configuration in the .env file.');
      } else if (error.message.includes('Failed to create trip')) {
        alert(`❌ Failed to create trip: ${error.message}`);
      } else if (error.message.includes('JWT')) {
        alert('❌ Authentication error. Please check your Supabase anon key.');
      } else if (error.message.includes('relation') && error.message.includes('does not exist')) {
        alert('❌ Database tables not found. Please run the migration SQL in your Supabase dashboard.');
      } else {
        alert(`❌ Failed to create trip: ${error.message}`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen bg-dark-900 py-12 px-6">
      <div className="mx-auto max-w-2xl">
        {/* Back Navigation */}
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-gray-400 hover:text-primary transition-smooth mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Home</span>
        </Link>

        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold font-poppins bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
            Plan Your Perfect Trip
          </h1>
          <p className="text-gray-400 font-light text-lg">
            Tell us about your dream destination and we'll craft the perfect itinerary
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Destination */}
          <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <label className="mb-3 block text-sm font-medium text-gray-300">
              Where would you like to go?
            </label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                placeholder="e.g., Tokyo, Japan"
                className="w-full rounded-xl border border-dark-600 bg-dark-800 px-12 py-4 text-white placeholder-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
                required
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid gap-6 sm:grid-cols-2 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div>
              <label className="mb-3 block text-sm font-medium text-gray-300">
                Start Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-dark-600 bg-dark-800 px-12 py-4 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-3 block text-sm font-medium text-gray-300">
                End Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-dark-600 bg-dark-800 px-12 py-4 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
                  required
                />
              </div>
            </div>
          </div>

          {/* Trip Type */}
          <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <label className="mb-3 block text-sm font-medium text-gray-300">
              Trip Type
            </label>
            <div className="relative">
              <Plane className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <select
                name="tripType"
                value={formData.tripType}
                onChange={handleChange}
                className="w-full rounded-xl border border-dark-600 bg-dark-800 px-12 py-4 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth appearance-none"
              >
                <option value="leisure">Leisure & Sightseeing</option>
                <option value="adventure">Adventure & Outdoor</option>
                <option value="business">Business Travel</option>
                <option value="family">Family Vacation</option>
                <option value="solo">Solo Adventure</option>
                <option value="romantic">Romantic Getaway</option>
              </select>
            </div>
          </div>

          {/* Group Size */}
          <div className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <label className="mb-3 block text-sm font-medium text-gray-300">
              Number of Travelers
            </label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="number"
                name="groupSize"
                value={formData.groupSize}
                onChange={handleChange}
                min="1"
                max="20"
                className="w-full rounded-xl border border-dark-600 bg-dark-800 px-12 py-4 text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-6 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full rounded-xl bg-primary px-8 py-4 text-lg font-semibold text-black btn-glow transition-smooth hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-dark-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-dark-900"></div>
                  <span>Generating Your Itinerary...</span>
                </div>
              ) : (
                'Generate My Itinerary'
              )}
            </button>
          </div>
        </form>

        {/* Background Glow */}
        <div className="absolute top-20 right-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10"></div>
      </div>
    </div>
  );
};

export default NewTrip;