const BASE = process.env.NEXT_PUBLIC_API_URL ?? "https://votewhispererbackend.onrender.com";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface Song {
  song_id: string;
  title: string;
  artist: string;
  vote_count: number;
  url?: string;
}

export interface SongsResponse {
  status: string;
  week: number;
  total: number;
  songs: Song[];
}

export interface TopPick {
  rank: number;
  name: string;
  score: number;
  vote_count: number;
  signal_summary: string;
  suggested_vote_weight: number;
  url?: string;
}

export interface AnalyzeResponse {
  status: string;
  total_songs: number;
  top_picks: TopPick[];
  recommendation: string;
}

export interface WalletInfo {
  status: string;
  address: string;
  bnb_balance: number;
  beat_balance: number;
  vebeat_balance: number;
  first_stake_acceleration_active: boolean;
  mode: string;
}

export interface AgentState {
  total_staked: number;
  total_rewards_claimed: number;
  votes_this_week_count: number;
  last_vote_time?: string;
  last_claim_time?: string;
}

export interface LastAction {
  description: string;
  tx_hash?: string;
  timestamp?: string;
}

export interface StatusResponse {
  agent: string;
  mode: string;
  wallet: WalletInfo;
  state: AgentState;
  contracts: Record<string, string>;
  last_action?: LastAction;
  bscscan?: {
    voting_contract?: string;
    beat_token?: string;
  };
}

export interface AgentResponse {
  status: string;
  response: string;
}

export interface LyricsResponse {
  status: string;
  lyrics: string;
  theme: string;
  styles: string[];
}

export interface MusicResponse {
  status: string;
  song_id?: number;
  title?: string;
  url?: string;       // Audiera song page
  file_url?: string;  // Direct MP3
  duration?: number;
  message?: string;
}

export interface LeaderboardSong {
  id: number;
  title: string;
  plays: number;
  likes: number;
  url: string;
}

export interface RisingTrack {
  id: number;
  title: string;
  plays: number;
  playsGrowth: number;
  url: string;
}

export interface LeaderboardResponse {
  status: string;
  top_played: LeaderboardSong[];
  community_favorite: LeaderboardSong;
  rising_track: RisingTrack;
  fetched_at: string;
}

export interface ChainStatsResponse {
  status: string;
  totalUsers: number;
  lastWeekActiveUsers: number;
  nftTotalSupply: number;
  lastWeekBurnedBeat: number;
  totalBurnedBeat: number;
}

// ── API calls ────────────────────────────────────────────────────────────────

export const api = {
  // Health
  root:    () => request<{ agent: string; mode: string; status: string }>("/"),
  status:  () => request<StatusResponse>("/status"),
  connect: (wallet_address: string) => request<{ status: string; message?: string; error?: string }>("/connect", { method: "POST", body: JSON.stringify({ wallet_address }) }),

  // Beatvote
  songs:      ()               => request<SongsResponse>("/songs"),
  analyze:    ()               => request<AnalyzeResponse>("/analyze", { method: "POST" }),
  leaderboard: ()              => request<LeaderboardResponse>("/leaderboard"),
  chainStats:  ()              => request<ChainStatsResponse>("/chain-stats"),

  // Agent
  agentAnalyze: ()             => request<AgentResponse>("/agent/analyze", { method: "POST" }),
  agentVote:    (auto = true)  => request<AgentResponse>("/agent/vote",    { method: "POST", body: JSON.stringify({ auto }) }),
  agentEarn:    ()             => request<AgentResponse>("/agent/earn",    { method: "POST" }),
  agentLoop:    ()             => request<AgentResponse>("/agent/loop",    { method: "POST" }),
  agentChat:    (message: string) => request<AgentResponse>("/agent/chat", { method: "POST", body: JSON.stringify({ message }) }),
  agentOnboard: (level: string)   => request<AgentResponse>("/agent/onboard", { method: "POST", body: JSON.stringify({ level }) }),

  // Skills
  wallet: ()                   => request<WalletInfo>("/wallet"),
  stake:  (amount: number)     => request<AgentResponse>("/stake",  { method: "POST", body: JSON.stringify({ amount }) }),
  claim:  ()                   => request<AgentResponse>("/claim",  { method: "POST" }),
  lyrics: (theme: string, styles: string[]) =>
    request<LyricsResponse>("/lyrics", { method: "POST", body: JSON.stringify({ theme, styles }) }),
  music: (styles: string[], lyrics?: string, inspiration?: string) =>
    request<MusicResponse>("/music",   { method: "POST", body: JSON.stringify({ styles, lyrics, inspiration, artist_id: "default" }) }),

  // State
  state: () => request<AgentState>("/state"),
};
