// API Response Types

export interface User {
  id: string;
  telegram_id?: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  photo_url?: string;
  role: 'participant' | 'organizer' | 'admin';
  coins: number;
  created_at: string;
}

export interface Hackathon {
  id: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  registration_deadline: string;
  status: 'upcoming' | 'active' | 'completed';
  max_team_size: number;
  min_team_size: number;
  skills: string[];
  image_url?: string;
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  hackathon_id: string;
  bio: string;
  skills: string[];
  desired_role: string;
  experience_level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  looking_for_team: boolean;
  contact_info?: string;
  portfolio_url?: string;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface Team {
  id: string;
  hackathon_id: string;
  name: string;
  description: string;
  captain_id: string;
  status: 'forming' | 'full' | 'active' | 'completed';
  looking_for_members: boolean;
  required_skills: string[];
  max_members: number;
  created_at: string;
  members?: TeamMember[];
  captain?: User;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: string;
  joined_at: string;
  user?: User;
}

export interface Invitation {
  id: string;
  team_id: string;
  user_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
  created_at: string;
  team?: Team;
  user?: User;
}

export interface JoinRequest {
  id: string;
  team_id: string;
  user_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
  created_at: string;
  team?: Team;
  user?: User;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'invitation' | 'join_request' | 'team_update' | 'hackathon_update' | 'system';
  title: string;
  message: string;
  read: boolean;
  data?: Record<string, unknown>;
  created_at: string;
}

// API Request Types
export interface CreateProfileRequest {
  bio: string;
  skills: string[];
  desired_role: string;
  experience_level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  looking_for_team: boolean;
  contact_info?: string;
  portfolio_url?: string;
}

export interface UpdateProfileRequest extends Partial<CreateProfileRequest> {}

export interface CreateTeamRequest {
  name: string;
  description: string;
  required_skills: string[];
  max_members?: number;
}

export interface UpdateTeamRequest extends Partial<CreateTeamRequest> {
  looking_for_members?: boolean;
}

export interface CreateInvitationRequest {
  user_id: string;
  message?: string;
}

export interface CreateJoinRequestRequest {
  message?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// Filters
export interface ParticipantsFilter {
  search?: string;
  skills?: string[];
  desired_role?: string;
  experience_level?: string;
  looking_for_team?: boolean;
}

export interface TeamsFilter {
  search?: string;
  status?: string;
  looking_for_members?: boolean;
  required_skills?: string[];
}

// Stats (for organizers)
export interface HackathonStats {
  total_participants: number;
  total_teams: number;
  participants_in_teams: number;
  participants_looking_for_team: number;
  skills_distribution: Record<string, number>;
  roles_distribution: Record<string, number>;
  teams_by_status: Record<string, number>;
}

// Casino Types
export interface CasinoBet {
  id: number;
  user_id: number;
  game_type: 'wheel' | 'dice' | 'slot';
  bet_amount: number;
  multiplier: number;
  win_amount?: number;
  result?: string;
  created_at: string;
}

export interface CasinoWheelSpinRequest {
  bet_amount: number;
}

export interface CasinoWheelSpinResponse {
  bet: CasinoBet;
  sector: string;
  win: boolean;
  win_amount: number;
}

export interface CasinoSlotSpinRequest {
  bet_amount: number;
}

export interface CasinoSlotSpinResponse {
  bet: CasinoBet;
  reels: string[];
  win: boolean;
  win_amount: number;
}

// Marketplace Types
export interface MarketplaceListing {
  id: number;
  seller_id: number;
  listing_type: 'llm_token' | 'server_rental' | 'hackathon_invitation' | 'other';
  title: string;
  description?: string;
  price: number;
  token_amount?: number;
  llm_provider?: string;
  server_specs?: string;
  rental_hours?: number;
  hackathon_id?: number;
  required_grade?: string;
  required_role?: string;
  status: 'active' | 'sold' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface CreateMarketplaceListingRequest {
  listing_type: 'llm_token' | 'server_rental' | 'hackathon_invitation' | 'other';
  title: string;
  description?: string;
  price: number;
  token_amount?: number;
  llm_provider?: string;
  server_specs?: string;
  rental_hours?: number;
  hackathon_id?: number;
  required_grade?: string;
  required_role?: string;
}

export interface CoinTransaction {
  id: number;
  user_id: number;
  amount: number;
  payment_method: 'crypto' | 'telegram_stars';
  payment_id?: string;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
}

export interface CreateCoinTransactionRequest {
  amount: number;
  payment_method: 'crypto' | 'telegram_stars';
}
