import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Sparkles, DollarSign } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen bg-dark-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 py-20 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-4xl text-center">
          {/* Brand */}
          <h1 className="mb-8 text-6xl font-bold font-poppins text-green-400">
            Triply
          </h1>

          {/* Main Headline */}
          <h2 className="mb-6 text-4xl font-bold text-white max-w-4xl mx-auto leading-tight">
            Plan Your Next Adventure in Seconds
          </h2>

          {/* Subtitle */}
          <p className="mb-12 text-xl text-gray-400 font-light max-w-2xl mx-auto leading-relaxed">
            Triply Gets You There, Before You Even Pack.
          </p>

          {/* CTA Button */}
          <Link
            to="/trips/new"
            className="inline-flex items-center space-x-3 rounded-xl bg-primary px-8 py-4 text-lg font-semibold text-black btn-glow transition-smooth hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-dark-900"
          >
            <Sparkles className="h-6 w-6" />
            <span>Create Trip</span>
          </Link>

          {/* Secondary CTA */}
          <div className="mt-6">
            <Link
              to="/trips"
              className="text-gray-400 hover:text-primary transition-smooth font-medium"
            >
              View My Trips →
            </Link>
          </div>

          {/* Feature Cards */}
          <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card-hover rounded-2xl bg-dark-800 p-8 text-center transition-smooth">
              <div className="mx-auto mb-4 w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-3 text-xl font-semibold">AI-Powered Planning</h3>
              <p className="text-gray-400 font-light">
                Smart algorithms create personalized itineraries based on your preferences and travel style.
              </p>
            </div>

            <div className="card-hover rounded-2xl bg-dark-800 p-8 text-center transition-smooth">
              <div className="mx-auto mb-4 w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-3 text-xl font-semibold">Smart Budgeting</h3>
              <p className="text-gray-400 font-light">
                Intelligent budget optimization with real-time currency conversion and cost tracking.
              </p>
            </div>
          </div>
        </div>

        {/* Background Glow */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary-dark/10 rounded-full blur-3xl -z-10"></div>
      </section>
    </div>
  );
};

export default Home;