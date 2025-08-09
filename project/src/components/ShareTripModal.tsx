import React, { useState } from 'react';
import { Share2, Copy, Mail, X, Check, MessageSquare, Download } from 'lucide-react';

interface ShareTripModalProps {
  tripData: any;
  isOpen: boolean;
  onClose: () => void;
}

const ShareTripModal: React.FC<ShareTripModalProps> = ({ tripData, isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Generate complete trip text
  const generateTripText = () => {
    const destination = tripData?.destination || 'Unknown Destination';
    const startDate = tripData?.startDate ? new Date(tripData.startDate).toLocaleDateString() : 'TBD';
    const endDate = tripData?.endDate ? new Date(tripData.endDate).toLocaleDateString() : 'TBD';
    const travelers = tripData?.groupSize || 1;
    const tripType = tripData?.tripType || 'leisure';
    
    let text = `🌍 ${destination.toUpperCase()} TRIP ITINERARY\n\n`;
    text += `📅 Dates: ${startDate} - ${endDate}\n`;
    text += `👥 Travelers: ${travelers}\n`;
    text += `🎯 Trip Type: ${tripType.charAt(0).toUpperCase() + tripType.slice(1)}\n\n`;
    
    // Add day-by-day itinerary
    if (tripData?.itinerary?.days && tripData.itinerary.days.length > 0) {
      text += `📋 DETAILED ITINERARY:\n\n`;
      
      tripData.itinerary.days.forEach((day, index) => {
        const dayDate = new Date(day.date).toLocaleDateString('en-US', { 
          weekday: 'long', 
          month: 'short', 
          day: 'numeric' 
        });
        
        text += `--- DAY ${day.day} (${dayDate}) ---\n`;
        
        if (day.activities && day.activities.length > 0) {
          day.activities.forEach((activity) => {
            text += `${activity.time} - ${activity.name}`;
            if (activity.cost > 0) {
              text += ` (₹${activity.cost.toLocaleString()})`;
            } else {
              text += ` (Free)`;
            }
            text += `\n`;
          });
          
          const dayTotal = day.activities.reduce((sum, activity) => sum + (activity.cost || 0), 0);
          text += `Day Total: ₹${dayTotal.toLocaleString()}\n\n`;
        } else {
          text += `No activities planned\n\n`;
        }
      });
      
      // Add total budget
      const totalBudget = tripData.itinerary.days.reduce((total, day) => {
        return total + (day.activities?.reduce((sum, activity) => sum + (activity.cost || 0), 0) || 0);
      }, 0);
      
      text += `💰 TOTAL ESTIMATED BUDGET: ₹${totalBudget.toLocaleString()}\n`;
      text += `💰 Average per day: ₹${Math.round(totalBudget / tripData.itinerary.days.length).toLocaleString()}\n\n`;
    }
    
    text += `✨ Created with Triply - AI Travel Planner\n`;
    text += `Plan your own trip at: ${window.location.origin}`;
    
    return text;
  };

  const tripText = generateTripText();

  // Copy to clipboard
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(tripText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = tripText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Download as text file
  const downloadAsFile = () => {
    const blob = new Blob([tripText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tripData?.destination || 'Trip'}_Itinerary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Share via WhatsApp
  const shareViaWhatsApp = () => {
    const encodedText = encodeURIComponent(tripText);
    window.open(`https://wa.me/?text=${encodedText}`, '_blank');
  };

  // Share via Gmail (web version)
  const shareNatively = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${tripData?.destination} Trip Itinerary`,
          text: tripText,
        });
      } catch (error) {
        console.log('Native sharing cancelled or failed');
      }
    } else {
      // Fallback to copy
      copyToClipboard();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-2xl rounded-2xl bg-dark-800 p-6 shadow-2xl animate-scale-in max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Share2 className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-white">Share Trip Itinerary</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-dark-700 hover:text-white transition-smooth"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Trip Text Display */}
        <div className="flex-1 overflow-hidden">
          <label className="block text-sm font-medium text-gray-300 mb-3">
            Complete Trip Information:
          </label>
          <div className="relative h-full">
            <textarea
              value={tripText}
              readOnly
              className="w-full h-96 rounded-xl border border-dark-600 bg-dark-700 px-4 py-3 text-sm text-white font-mono resize-none focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 space-y-4">
          {/* Single Row Actions */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={copyToClipboard}
              className="flex items-center justify-center space-x-2 rounded-xl bg-dark-600 px-4 py-3 text-white font-semibold hover:bg-dark-500 transition-smooth"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>
            
            <button
              onClick={shareViaWhatsApp}
              className="flex items-center justify-center space-x-2 rounded-xl bg-dark-600 px-4 py-3 text-white font-semibold hover:bg-dark-500 transition-smooth"
            >
              <span className="text-lg">💬</span>
              <span>WhatsApp</span>
            </button>

            <button
              onClick={downloadAsFile}
              className="flex items-center justify-center space-x-2 rounded-xl bg-dark-600 px-4 py-3 text-white font-semibold hover:bg-dark-500 transition-smooth"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Info Note */}
        <div className="mt-4 rounded-lg bg-primary/10 border border-primary/20 p-3">
          <p className="text-xs text-primary">
            💡 <strong>Easy sharing:</strong> Copy text to paste anywhere, share via WhatsApp, or download as a file. Click outside to close.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ShareTripModal;