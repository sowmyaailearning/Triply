import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const CalendarView = ({ tripData }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTrip, setSelectedTrip] = useState(null);

  // Generate calendar days for current month
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    // Generate 42 days (6 weeks)
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  // Check if a date has trip activities
  const getTripForDate = (date) => {
    if (!tripData?.itinerary?.days) return null;
    
    const dateString = date.toISOString().split('T')[0];
    return tripData.itinerary.days.find(day => day.date === dateString);
  };

  // Check if trip date is in the future
  const isFutureTrip = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tripDate = new Date(date);
    tripDate.setHours(0, 0, 0, 0);
    return tripDate > today;
  };

  // Handle date click
  const handleDateClick = (date) => {
    const tripDay = getTripForDate(date);
    if (tripDay) {
      setSelectedDate(date);
      setSelectedTrip(tripDay);
    }
  };

  // Close details panel
  const closeDetails = () => {
    setSelectedDate(null);
    setSelectedTrip(null);
  };

  // Get trip color and text based on date
  const getTripInfo = (date) => {
    const isUpcoming = isFutureTrip(date);
    const destination = tripData?.destination || 'Trip';
    
    return {
      color: isUpcoming ? 'bg-orange-500' : 'bg-primary',
      text: isUpcoming ? 'Upcoming' : destination
    };
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const isCurrentMonth = (date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const calendarDays = generateCalendarDays();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Calendar className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold font-poppins">Trip Calendar</h2>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="rounded-lg p-2 text-gray-400 hover:bg-dark-700 hover:text-white transition-smooth"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <h3 className="text-lg font-semibold text-white min-w-[140px] text-center">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          
          <button
            onClick={() => navigateMonth(1)}
            className="rounded-lg p-2 text-gray-400 hover:bg-dark-700 hover:text-white transition-smooth"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-2xl bg-dark-800 p-6">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-sm font-medium text-gray-400 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((date, index) => {
            const tripDay = getTripForDate(date);
            const hasTrip = !!tripDay;
            const isCurrentMonthDay = isCurrentMonth(date);
            const isTodayDate = isToday(date);

            return (
              <div
                key={index}
                onClick={() => handleDateClick(date)}
                className={`relative aspect-square rounded-lg p-2 text-center transition-smooth ${
                  isCurrentMonthDay
                    ? hasTrip 
                      ? 'text-white hover:bg-dark-700 cursor-pointer'
                      : 'text-white hover:bg-dark-700'
                    : 'text-gray-600'
                } ${isTodayDate ? 'ring-2 ring-primary' : ''}`}
              >
                {/* Date Number */}
                <div className="text-sm font-medium mb-1">
                  {date.getDate()}
                </div>

                {/* Trip Indicator */}
                {hasTrip && isCurrentMonthDay && (
                  <div className="space-y-1">
                    <div className={`w-full h-2 rounded-full ${getTripInfo(date).color}`}></div>
                    <div className="text-xs text-gray-300 truncate">
                      {getTripInfo(date).text}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Trip Details Popup */}
      {selectedTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-md rounded-2xl bg-dark-800 p-6 shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-primary">Trip Details</h3>
              <button
                onClick={closeDetails}
                className="rounded-lg p-2 text-gray-400 hover:bg-dark-700 hover:text-white transition-smooth"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="rounded-xl bg-dark-700 p-4">
                <div className="text-sm text-gray-400 mb-1">Destination</div>
                <div className="text-lg font-medium text-white">{tripData?.destination}</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-dark-700 p-4">
                  <div className="text-sm text-gray-400 mb-1">Date</div>
                  <div className="text-white font-medium">{selectedDate?.toLocaleDateString()}</div>
                </div>
                
                <div className="rounded-xl bg-dark-700 p-4">
                  <div className="text-sm text-gray-400 mb-1">Trip Day</div>
                  <div className="text-white font-medium">Day {selectedTrip.day}</div>
                </div>
              </div>
              
              {selectedTrip.activities && selectedTrip.activities.length > 0 && (
                <div className="rounded-xl bg-dark-700 p-4">
                  <div className="text-sm text-gray-400 mb-3">Activities</div>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedTrip.activities.map((activity, index) => (
                      <div key={index} className="text-sm">
                        <div className="text-gray-300">
                          <span className="text-primary font-medium">{activity.time}</span>
                          <span className="ml-2">{activity.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="rounded-2xl bg-dark-800 p-6">
        <h3 className="text-lg font-semibold mb-4">Trip Legend</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 rounded bg-primary"></div>
            <span className="text-sm text-gray-300">Past Trips (Destination)</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 rounded bg-orange-500"></div>
            <span className="text-sm text-gray-300">Upcoming Trips</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;