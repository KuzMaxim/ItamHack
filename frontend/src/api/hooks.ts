import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, getAuthToken } from './client';
import type {
  Hackathon,
  Profile,
  Team,
  Invitation,
  JoinRequest,
  Notification,
  CreateProfileRequest,
  UpdateProfileRequest,
  CreateTeamRequest,
  UpdateTeamRequest,
  ParticipantsFilter,
  TeamsFilter,
  HackathonStats,
  User,
  CasinoBet,
  CasinoWheelSpinRequest,
  CasinoWheelSpinResponse,
  CasinoSlotSpinRequest,
  CasinoSlotSpinResponse,
  MarketplaceListing,
  CreateMarketplaceListingRequest,
  CoinTransaction,
  CreateCoinTransactionRequest,
} from './types';

// Backend-specific types (to adapt responses to frontend models)
interface BackendParticipant {
  id: number;
  user_id: number;
  hackathon_id: number;
  bio?: string | null;
  desired_role?: string | null;
  experience_level?: string | null;
  is_visible: boolean;
  skills: { id: number; name: string }[];
  user?: User;
}

// Keys for React Query
export const queryKeys = {
  hackathons: ['hackathons'] as const,
  hackathon: (id: string) => ['hackathons', id] as const,
  profile: (hackathonId: string) => ['profile', hackathonId] as const,
  participants: (hackathonId: string, filters?: ParticipantsFilter) =>
    ['participants', hackathonId, filters] as const,
  teams: (hackathonId: string, filters?: TeamsFilter) =>
    ['teams', hackathonId, filters] as const,
  myTeam: (hackathonId: string) => ['myTeam', hackathonId] as const,
  team: (teamId: string) => ['team', teamId] as const,
  teamJoinRequests: (teamId: string) => ['teamJoinRequests', teamId] as const,
  myInvitations: ['myInvitations'] as const,
  notifications: ['notifications'] as const,
  hackathonStats: (hackathonId: string) => ['hackathonStats', hackathonId] as const,
  me: ['me'] as const,
  casinoBets: ['casino', 'bets'] as const,
  marketplaceListings: ['marketplace', 'listings'] as const,
  myMarketplaceListings: ['marketplace', 'my', 'listings'] as const,
  coinTransactions: ['coins', 'transactions'] as const,
};

// ============ User ============
export const useCurrentUser = () => {
  // Используем функцию для enabled чтобы она пересчитывалась
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      const token = getAuthToken();
      console.log('[useCurrentUser] Fetching user, token present:', !!token);
      if (!token) {
        throw new Error('No token available');
      }
      return apiClient.get<User>('/users/me');
    },
    retry: false,
    enabled: () => {
      const hasToken = !!getAuthToken();
      console.log('[useCurrentUser] enabled check:', hasToken);
      return hasToken;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// ============ Hackathons ============
export const useHackathons = () =>
  useQuery({
    queryKey: queryKeys.hackathons,
    queryFn: () => apiClient.get<Hackathon[]>('/hackathons'),
  });

export const useHackathon = (id: string) =>
  useQuery({
    queryKey: queryKeys.hackathon(id),
    queryFn: () => apiClient.get<Hackathon>(`/hackathons/${id}`),
    enabled: !!id,
  });

export const useCreateHackathon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => apiClient.post<Hackathon>('/hackathons', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathons });
    },
  });
};

export const useUpdateHackathon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient.patch<Hackathon>(`/hackathons/${id}`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathons });
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathon(variables.id) });
    },
  });
};

export const useDeleteHackathon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/hackathons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathons });
    },
  });
};

// ============ Profile ============
export const useMyProfile = (hackathonId: string) =>
  useQuery({
    queryKey: queryKeys.profile(hackathonId),
    queryFn: () => apiClient.get<Profile>(`/hackathons/${hackathonId}/me/profile`),
    enabled: !!hackathonId,
  });

export const useCreateProfile = (hackathonId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProfileRequest) =>
      apiClient.post<Profile>(`/hackathons/${hackathonId}/me/profile`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile(hackathonId) });
    },
  });
};

export const useUpdateProfile = (hackathonId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateProfileRequest) =>
      apiClient.patch<Profile>(`/hackathons/${hackathonId}/me/profile`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile(hackathonId) });
    },
  });
};

// ============ Participants ============
export const useParticipants = (hackathonId: string, filters?: ParticipantsFilter) =>
  useQuery({
    queryKey: queryKeys.participants(hackathonId, filters),
    queryFn: () => {
      const params = new URLSearchParams();
      if (filters?.search) params.append('search', filters.search);
      if (filters?.skills?.length) {
        filters.skills.forEach((skill) => params.append('skills', skill));
      }
      // backend expects `role` instead of `desired_role`
      if (filters?.desired_role) params.append('role', filters.desired_role);
      // backend expects `free_only` instead of `looking_for_team`
      if (filters?.looking_for_team !== undefined)
        params.append('free_only', String(filters.looking_for_team));
      const query = params.toString();
      return apiClient
        .get<BackendParticipant[]>(
          `/hackathons/${hackathonId}/participants${query ? `?${query}` : ''}`
        )
        .then((items) =>
          items.map<Profile>((p) => ({
            id: String(p.id),
            user_id: String(p.user_id),
            hackathon_id: String(p.hackathon_id),
            bio: p.bio || '',
            skills: p.skills.map((s) => s.name),
            desired_role: p.desired_role || '',
            experience_level: (p.experience_level as Profile['experience_level']) || 'beginner',
            looking_for_team: true,
            created_at: '',
            updated_at: '',
            user: p.user,
          }))
        );
    },
    enabled: !!hackathonId,
  });

// ============ Teams ============
export const useTeams = (hackathonId: string, filters?: TeamsFilter) =>
  useQuery({
    queryKey: queryKeys.teams(hackathonId, filters),
    queryFn: () => {
      // backend currently doesn't support filters, so we just fetch all teams for hackathon
      return apiClient.get<Team[]>(`/hackathons/${hackathonId}/teams`);
    },
    enabled: !!hackathonId,
  });

export const useMyTeam = (hackathonId: string) =>
  useQuery({
    queryKey: queryKeys.myTeam(hackathonId),
    queryFn: () => apiClient.get<Team>(`/hackathons/${hackathonId}/teams/my`),
    enabled: !!hackathonId,
  });

export const useTeam = (teamId: string) =>
  useQuery({
    queryKey: queryKeys.team(teamId),
    queryFn: () => apiClient.get<Team>(`/teams/${teamId}`),
    enabled: !!teamId,
  });

export const useCreateTeam = (hackathonId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTeamRequest) =>
      // backend TeamCreate accepts only name, description and status
      apiClient.post<Team>(`/hackathons/${hackathonId}/teams`, {
        name: data.name,
        description: data.description,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teams(hackathonId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.myTeam(hackathonId) });
    },
  });
};

export const useUpdateTeam = (teamId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateTeamRequest) =>
      apiClient.patch<Team>(`/teams/${teamId}`, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team(teamId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.teams(data.hackathon_id) });
    },
  });
};

// ============ Invitations ============
export const useMyInvitations = () =>
  useQuery({
    queryKey: queryKeys.myInvitations,
    queryFn: () => apiClient.get<Invitation[]>('/me/invitations'),
  });

export const useCreateInvitation = (teamId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { user_id: string; message?: string }) =>
      apiClient.post<Invitation>(`/teams/${teamId}/invitations`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myInvitations });
    },
  });
};

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      apiClient.post<void>(`/invitations/${invitationId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myInvitations });
      queryClient.invalidateQueries({ queryKey: ['myTeam'] });
    },
  });
};

export const useRejectInvitation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      apiClient.post<void>(`/invitations/${invitationId}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myInvitations });
    },
  });
};

// ============ Join Requests ============
export const useTeamJoinRequests = (teamId: string) =>
  useQuery({
    queryKey: queryKeys.teamJoinRequests(teamId),
    queryFn: () => apiClient.get<JoinRequest[]>(`/teams/${teamId}/join-requests`),
    enabled: !!teamId,
  });

export const useCreateJoinRequest = (teamId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { message?: string }) =>
      apiClient.post<JoinRequest>(`/teams/${teamId}/join-requests`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teamJoinRequests(teamId) });
    },
  });
};

export const useApproveJoinRequest = (teamId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) =>
      apiClient.post<void>(`/join-requests/${requestId}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teamJoinRequests(teamId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.team(teamId) });
    },
  });
};

export const useRejectJoinRequest = (teamId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) =>
      apiClient.post<void>(`/join-requests/${requestId}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teamJoinRequests(teamId) });
    },
  });
};

// ============ Notifications ============
export const useNotifications = () =>
  useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => apiClient.get<Notification[]>('/me/notifications'),
  });

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) =>
      apiClient.post<void>(`/notifications/${notificationId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
};

// ============ Organizer Stats ============
export const useHackathonStats = (hackathonId: string) =>
  useQuery({
    queryKey: queryKeys.hackathonStats(hackathonId),
    queryFn: () => apiClient.get<HackathonStats>(`/hackathons/${hackathonId}/stats`),
    enabled: !!hackathonId,
  });

// ============ Casino ============
export const useCasinoBets = () =>
  useQuery({
    queryKey: queryKeys.casinoBets,
    queryFn: () => apiClient.get<CasinoBet[]>('/casino/bets'),
  });

export const useSpinWheel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CasinoWheelSpinRequest) =>
      apiClient.post<CasinoWheelSpinResponse>('/casino/wheel/spin', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.casinoBets });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
};

export const useSpinSlot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CasinoSlotSpinRequest) =>
      apiClient.post<CasinoSlotSpinResponse>('/casino/slot/spin', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.casinoBets });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
};

// ============ Marketplace ============
export const useMarketplaceListings = (listingType?: string) =>
  useQuery({
    queryKey: [...queryKeys.marketplaceListings, listingType],
    queryFn: () => {
      const params = listingType ? `?listing_type=${listingType}` : '';
      return apiClient.get<MarketplaceListing[]>(`/marketplace/listings${params}`);
    },
  });

export const useMyMarketplaceListings = () =>
  useQuery({
    queryKey: queryKeys.myMarketplaceListings,
    queryFn: () => apiClient.get<MarketplaceListing[]>('/marketplace/my/listings'),
  });

export const useCreateMarketplaceListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateMarketplaceListingRequest) =>
      apiClient.post<MarketplaceListing>('/marketplace/listings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.marketplaceListings });
      queryClient.invalidateQueries({ queryKey: queryKeys.myMarketplaceListings });
    },
  });
};

export const usePurchaseMarketplaceListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (listingId: number) =>
      apiClient.post(`/marketplace/listings/${listingId}/purchase`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.marketplaceListings });
      queryClient.invalidateQueries({ queryKey: queryKeys.myMarketplaceListings });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
};

// ============ Coins ============
export const useCoinTransactions = () =>
  useQuery({
    queryKey: queryKeys.coinTransactions,
    queryFn: () => apiClient.get<CoinTransaction[]>('/coins/transactions'),
  });

export const useDepositCoins = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCoinTransactionRequest) =>
      apiClient.post<CoinTransaction>('/coins/deposit', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.coinTransactions });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
};
