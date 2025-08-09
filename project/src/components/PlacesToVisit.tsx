import React, { useState } from 'react';
import { MapPin, Star, Eye, EyeOff } from 'lucide-react';

const PlacesToVisit = ({ tripData }) => {
  const [showHiddenGems, setShowHiddenGems] = useState(false);
  
  // Generate places based on trip destination
  const getPlacesForDestination = (destination) => {
    const destinationLower = destination?.toLowerCase() || '';
    
    if (destinationLower.includes('goa')) {
      return [
        {
          id: 1,
          name: 'Baga Beach',
          category: 'Beach',
          description: 'Popular beach known for water sports and vibrant nightlife',
          isHiddenGem: false,
          image: 'https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?w=400',
          rating: 4.6
        },
        {
          id: 2,
          name: 'Basilica of Bom Jesus',
          category: 'Heritage',
          description: 'UNESCO World Heritage Site with stunning baroque architecture',
          isHiddenGem: false,
          image: 'https://images.pexels.com/photos/3408354/pexels-photo-3408354.jpeg?w=400',
          rating: 4.8
        },
        {
          id: 3,
          name: 'Dudhsagar Falls',
          category: 'Nature',
          description: 'Spectacular four-tiered waterfall in the Western Ghats',
          isHiddenGem: false,
          image: 'https://images.pexels.com/photos/1519088/pexels-photo-1519088.jpeg?w=400',
          rating: 4.7
        },
        {
          id: 4,
          name: 'Fontainhas',
          category: 'Culture',
          description: 'Colorful Portuguese quarter with narrow winding streets',
          isHiddenGem: true,
          image: 'https://images.pexels.com/photos/4587959/pexels-photo-4587959.jpeg?w=400',
          rating: 4.5
        },
        {
          id: 5,
          name: 'Spice Plantation Tour',
          category: 'Experience',
          description: 'Authentic spice farm experience with traditional lunch',
          isHiddenGem: true,
          image: 'https://images.pexels.com/photos/4199098/pexels-photo-4199098.jpeg?w=400',
          rating: 4.4
        }
      ];
    } else if (destinationLower.includes('delhi')) {
      return [
        {
          id: 1,
          name: 'Red Fort',
          category: 'Heritage',
          description: 'Iconic Mughal fortress and UNESCO World Heritage Site',
          isHiddenGem: false,
          image: 'https://images.pexels.com/photos/3408354/pexels-photo-3408354.jpeg?w=400',
          rating: 4.6
        },
        {
          id: 2,
          name: 'India Gate',
          category: 'Monument',
          description: 'War memorial and iconic landmark of New Delhi',
          isHiddenGem: false,
          image: 'https://images.pexels.com/photos/2428681/pexels-photo-2428681.jpeg?w=400',
          rating: 4.5
        },
        {
          id: 3,
          name: 'Chandni Chowk',
          category: 'Market',
          description: 'Historic market with street food and traditional shopping',
          isHiddenGem: false,
          image: 'https://images.pexels.com/photos/4199098/pexels-photo-4199098.jpeg?w=400',
          rating: 4.4
        },
        {
          id: 4,
          name: 'Hauz Khas Village',
          category: 'Culture',
          description: 'Trendy area with cafes, boutiques and historic ruins',
          isHiddenGem: true,
          image: 'https://images.pexels.com/photos/4587959/pexels-photo-4587959.jpeg?w=400',
          rating: 4.3
        },
        {
          id: 5,
          name: 'Lodhi Gardens',
          category: 'Garden',
          description: 'Peaceful gardens with medieval tombs and walking paths',
          isHiddenGem: true,
          image: 'https://images.pexels.com/photos/1519088/pexels-photo-1519088.jpeg?w=400',
          rating: 4.2
        }
      ];
    } else {
      // Generic places for other destinations
      return [
        {
          id: 1,
          name: `${destination} City Center`,
          category: 'Sightseeing',
          description: `Explore the heart of ${destination} with its main attractions`,
          isHiddenGem: false,
          image: 'https://images.pexels.com/photos/2428681/pexels-photo-2428681.jpeg?w=400',
          rating: 4.5
        },
        {
          id: 2,
          name: `Local Market`,
          category: 'Shopping',
          description: `Traditional market showcasing local culture and crafts`,
          isHiddenGem: false,
          image: 'https://images.pexels.com/photos/4199098/pexels-photo-4199098.jpeg?w=400',
          rating: 4.3
        },
        {
          id: 3,
          name: `Historic District`,
          category: 'Heritage',
          description: `Discover the rich history and architecture of ${destination}`,
          isHiddenGem: true,
          image: 'https://images.pexels.com/photos/3408354/pexels-photo-3408354.jpeg?w=400',
          rating: 4.4
        }
      ];
    }
  };

  const places = getPlacesForDestination(tripData?.destination);

  const filteredPlaces = showHiddenGems 
    ? places.filter(place => place.isHiddenGem)
    : places;

  return (
    <div className="space-y-8">
      {/* Header with Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-poppins mb-2">Places to Visit</h2>
          <p className="text-gray-400">Curated destinations for your Tokyo adventure</p>
        </div>
        
        <button
          onClick={() => setShowHiddenGems(!showHiddenGems)}
          className={`flex items-center space-x-2 rounded-xl px-4 py-2 text-sm font-medium transition-smooth ${
            showHiddenGems
              ? 'bg-primary text-dark-900'
              : 'bg-dark-800 text-gray-300 hover:bg-dark-700'
          }`}
        >
          {showHiddenGems ? (
            <>
              <EyeOff className="h-4 w-4" />
              <span>Show All</span>
            </>
          ) : (
            <>
              <Eye className="h-4 w-4" />
              <span>Hidden Gems</span>
            </>
          )}
        </button>
      </div>

      {/* Places Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPlaces.map((place) => (
          <div
            key={place.id}
            className="group relative overflow-hidden rounded-2xl bg-dark-800 card-hover transition-smooth"
          >
            {/* Image */}
            <div className="aspect-video overflow-hidden">
              <img
                src={place.image}
                alt={place.name}
                className="h-full w-full object-cover transition-smooth group-hover:scale-105"
              />
              {place.isHiddenGem && (
                <div className="absolute top-3 right-3 rounded-full bg-primary px-2 py-1 text-xs font-medium text-dark-900">
                  Hidden Gem
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-white group-hover:text-primary transition-smooth">
                    {place.name}
                  </h3>
                  <p className="text-sm text-primary">{place.category}</p>
                </div>
                <div className="flex items-center space-x-1 text-sm">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-gray-300">{place.rating}</span>
                </div>
              </div>
              
              <p className="text-sm text-gray-400 line-clamp-2">
                {place.description}
              </p>
              
              <div className="mt-4 flex items-center space-x-2 text-xs text-gray-500">
                <MapPin className="h-3 w-3" />
                <span>View on Map</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State for Hidden Gems */}
      {showHiddenGems && filteredPlaces.length === 0 && (
        <div className="rounded-2xl bg-dark-800 p-12 text-center">
          <Eye className="mx-auto mb-4 h-12 w-12 text-gray-600" />
          <h3 className="mb-2 text-lg font-semibold text-gray-300">No Hidden Gems Found</h3>
          <p className="text-gray-500">Try exploring all places to discover amazing destinations.</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-dark-800 p-4 text-center">
          <div className="text-2xl font-bold text-primary">{places.length}</div>
          <div className="text-sm text-gray-400">Total Places</div>
        </div>
        <div className="rounded-xl bg-dark-800 p-4 text-center">
          <div className="text-2xl font-bold text-primary">
            {places.filter(p => p.isHiddenGem).length}
          </div>
          <div className="text-sm text-gray-400">Hidden Gems</div>
        </div>
        <div className="rounded-xl bg-dark-800 p-4 text-center">
          <div className="text-2xl font-bold text-primary">4.7</div>
          <div className="text-sm text-gray-400">Avg Rating</div>
        </div>
      </div>
    </div>
  );
};

export default PlacesToVisit;