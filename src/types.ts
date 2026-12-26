export interface BusRoute {
  id: string;
  name: string;
  distance: string;
  time: string;
  popular: boolean;
  stops: string[];
}

export interface TripHistoryItem {
  id: string;
  from: string;
  to: string;
  timestamp: number;
  directRoutesCount: number;
  transferRoutesCount: number;
}
