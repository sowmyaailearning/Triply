import React, { useState } from 'react';
import { Clock, MapPin, DollarSign } from 'lucide-react';

interface Activity {
  time: string;
  name: string;
  cost: number;
}

interface Day {
  day: number;
  date: string;
  activities: Activity[];
}

interface ItineraryCardProps {
  day: Day;
}

const ItineraryCard: React.FC<ItineraryCardProps> = ({ day }) => {
  const totalCost = day.activities.reduce((sum, activity) => sum + activity.cost, 0);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="rounded-2xl bg-dark-800 p-6 card-hover transition-smooth">
      {/* Day Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-primary">
            Day {day.day}
          </h3>
          <p className="text-sm text-gray-400">
            {formatDate(day.date)}
          </p>
        </div>
        <div className="flex items-center space-x-1 text-primary">
          <span className="font-semibold">₹{totalCost.toLocaleString()}</span>
        </div>
      </div>

      {/* Activities */}
      <div className="space-y-4">
        {day.activities.map((activity, index) => (
          <div
            key={index}
            className="flex items-start space-x-4 rounded-xl bg-dark-700 p-4 hover:bg-dark-600 transition-smooth"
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
                <div className="flex items-center space-x-1">
                  <MapPin className="h-3 w-3" />
                  <span>View location</span>
                </div>
                {activity.cost > 0 && (
                  <span className="text-primary font-medium">
                    ₹{activity.cost.toLocaleString()}
                  </span>
                )}
                {activity.cost === 0 && (
                  <span className="text-green-400 font-medium">
                    Free
                  </span>
                )}
              </div>
            </div>

            {/* Drag Handle */}
            <div className="flex flex-col space-y-1 opacity-40 hover:opacity-60 cursor-move">
              <div className="h-1 w-4 rounded bg-gray-500"></div>
              <div className="h-1 w-4 rounded bg-gray-500"></div>
              <div className="h-1 w-4 rounded bg-gray-500"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Day Summary */}
      <div className="mt-6 rounded-xl bg-dark-700 p-4">
        <div className="flex items-center justify-between text-sm">
          <div className="text-gray-300">
            <span className="font-medium">{day.activities.length} activities</span>
            <span className="text-gray-500"> planned for this day</span>
          </div>
          <div className="text-primary font-medium">
            Total: ₹{totalCost.toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItineraryCard;