import { useState, useEffect } from 'react';
import { api } from '../lib/api.js';

export default function PlatformMap({ onLocationSelect, selectedLocation }) {
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSpot, setSelectedSpot] = useState(selectedLocation);

  useEffect(() => {
    fetchPlatformMap();
  }, []);

  const fetchPlatformMap = async () => {
    try {
      const response = await api.get('/booth-applications/platform-map');
      setMapData(response.data);
    } catch (error) {
      console.error('Error fetching platform map:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSpotClick = (zone, spot) => {
    const location = {
      zone: zone.name,
      coordinates: {
        x: spot.x,
        y: spot.y
      },
      description: `${zone.name} - Spot ${spot.id}`
    };
    
    setSelectedSpot(location);
    onLocationSelect(location);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="text-lg">Loading platform map...</div>
      </div>
    );
  }

  if (!mapData) {
    return (
      <div className="text-center p-8">
        <div className="text-red-600">Error loading platform map</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Select Your Booth Location</h3>
        <p className="text-sm text-gray-600">Click on an available spot to select your booth location</p>
      </div>

      <div className="space-y-4">
        {mapData.zones.map((zone) => (
          <div key={zone.id} className="border rounded-lg p-4">
            <div className="mb-3">
              <h4 className="font-semibold text-gray-800">{zone.name}</h4>
              <p className="text-sm text-gray-600">{zone.description}</p>
            </div>
            
            <div className="relative bg-gray-100 rounded-lg p-4" style={{ minHeight: '200px' }}>
              <div className="absolute inset-4 border-2 border-gray-300 rounded-lg bg-white">
                {zone.boothSpots.map((spot) => (
                  <button
                    key={spot.id}
                    onClick={() => handleSpotClick(zone, spot)}
                    disabled={!spot.available}
                    className={`absolute w-8 h-8 rounded border-2 transition-all duration-200 ${
                      !spot.available
                        ? 'bg-red-200 border-red-400 cursor-not-allowed'
                        : selectedSpot?.coordinates?.x === spot.x && selectedSpot?.coordinates?.y === spot.y
                        ? 'bg-blue-500 border-blue-700 transform scale-110'
                        : 'bg-blue-200 border-blue-400 hover:bg-blue-300 hover:scale-105'
                    }`}
                    style={{
                      left: `${(spot.x / 200) * 100}%`,
                      top: `${(spot.y / 100) * 100}%`,
                    }}
                    title={
                      !spot.available
                        ? 'Not available'
                        : `Spot ${spot.id} - Click to select`
                    }
                  >
                    <span className="text-xs font-bold">
                      {spot.available ? spot.id.replace(zone.id, '').toUpperCase() : 'X'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mt-2 flex justify-between text-xs">
              <span className="text-blue-600">● Available</span>
              <span className="text-red-600">● Occupied</span>
              <span className="text-blue-600">● Selected</span>
            </div>
          </div>
        ))}
      </div>

      {selectedSpot && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 mb-2">Selected Location</h4>
          <p className="text-sm text-blue-700">
            <strong>Zone:</strong> {selectedSpot.zone}
          </p>
          <p className="text-sm text-blue-700">
            <strong>Coordinates:</strong> ({selectedSpot.coordinates.x}, {selectedSpot.coordinates.y})
          </p>
          {selectedSpot.description && (
            <p className="text-sm text-blue-700">
              <strong>Description:</strong> {selectedSpot.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}