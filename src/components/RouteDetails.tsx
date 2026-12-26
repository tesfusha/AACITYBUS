import React from 'react';
import { ArrowLeft, Navigation, Clock, MapPin, Heart } from 'lucide-react';
import { BusRoute } from '../types';

interface RouteDetailsProps {
  route: BusRoute;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function RouteDetails({ route, onBack, isFavorite, onToggleFavorite }: RouteDetailsProps) {
  return (
    <div className="h-full flex flex-col bg-gray-50 pb-20">
      <div className="bg-green-600 text-white p-4 pt-8 sticky top-0 z-10 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <button 
            onClick={onBack}
            className="flex items-center space-x-2 text-white hover:opacity-80"
          >
            <ArrowLeft size={20} />
            <span>Back to routes</span>
          </button>
          <button 
            onClick={onToggleFavorite}
            className="text-white hover:opacity-80 p-2 -mr-2"
          >
            <Heart size={24} fill={isFavorite ? "currentColor" : "none"} className={isFavorite ? "text-red-400" : "text-white"} />
          </button>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-white text-green-600 font-bold rounded-lg w-14 h-14 flex items-center justify-center text-2xl">
            {route.id}
          </div>
          <div>
            <h1 className="text-xl font-bold">{route.name}</h1>
            <div className="flex items-center opacity-90 text-sm mt-1 space-x-4">
              <span className="flex items-center"><Navigation size={14} className="mr-1" /> {route.distance}</span>
              <span className="flex items-center"><Clock size={14} className="mr-1" /> {route.time}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 flex-1 overflow-y-auto">
        <h2 className="text-lg font-bold text-gray-800 mb-6">Route Stops</h2>
        <div className="relative">
          {/* Vertical line connecting stops */}
          <div className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-green-200"></div>
          
          <div className="space-y-6">
            {route.stops.map((stop, index) => (
              <div key={index} className="flex flex-row relative z-10 items-start">
                <div className={`w-6 h-6 rounded-full border-4 flex-shrink-0 mt-0.5
                  ${index === 0 || index === route.stops.length - 1 ? 'border-green-600 bg-white' : 'border-green-400 bg-white'}`} 
                />
                <div className="ml-4">
                  <h3 className="font-semibold text-gray-800">{stop}</h3>
                  {index === 0 && <p className="text-xs text-gray-500">Origin</p>}
                  {index === route.stops.length - 1 && <p className="text-xs text-gray-500">Destination</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="p-4 bg-white border-t border-gray-200 shadow-lg mt-auto pb-8 relative z-20">
        <button 
          disabled
          className="w-full bg-green-100 text-green-700 font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 cursor-not-allowed opacity-80"
        >
          <MapPin size={20} />
          <span>Track Live Bus (Coming Soon!)</span>
        </button>
      </div>
    </div>
  );
}
