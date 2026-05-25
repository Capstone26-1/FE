export interface TrainSegment {
  line: string;
  from: string;
  to: string;
  stops: number;
  departureTime: string;
  color: 'blue' | 'green' | 'red' | 'orange' | 'purple';
}

export interface TrainRoute {
  id: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  transfers: number;
  transferStation?: string;
  segments: TrainSegment[];
  isRecommended?: boolean;
  urgency?: 'normal' | 'warning' | 'critical';
}

export interface SearchResult {
  from: string;
  to: string;
  routes: TrainRoute[];
  searchTime: string;
}

export interface FavoriteRoute {
  id: string;
  from: string;
  to: string;
  lines: string[];
  lastTrainTime: string;
  icon: 'home' | 'building' | 'star';
}

export interface RecentSearch {
  from: string;
  to: string;
  searchedAt: string;
  lastTrainTime: string;
}

export type ViewType = 'home' | 'results' | 'notifications' | 'favorites';

export interface AppState {
  view: ViewType;
  searchFrom: string;
  searchTo: string;
  searchResult: SearchResult | null;
  selectedRoute: TrainRoute | null;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
