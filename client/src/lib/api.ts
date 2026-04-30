const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export type TransactionType =
  | "win"
  | "loss"
  | "deposit"
  | "withdrawal"
  | "reward"
  | "bonus"
  | "adjustment";

export type RewardType = "food" | "free_play" | "hotel" | "drink" | "merch" | "cashback" | "other";

export type Person = {
  id: number;
  name: string;
  nickname?: string | null;
  avatarEmoji?: string | null;
  color?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { transactions: number };
};

export type Game = {
  id: number;
  name: string;
  category?: string | null;
  iconEmoji?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { transactions: number };
};

export type Transaction = {
  id: number;
  personId: number;
  gameId: number;
  type: TransactionType;
  amount: number;
  casinoOrLocation?: string | null;
  rewardType?: RewardType | null;
  note?: string | null;
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
  person: Person;
  game: Game;
};

export type TransactionInput = {
  personId: number;
  gameId: number;
  type: TransactionType;
  amount: number;
  occurredAt?: string;
  casinoOrLocation?: string | null;
  rewardType?: RewardType | null;
  note?: string | null;
};

export type TransactionQuery = {
  personId?: string | number;
  gameId?: string | number;
  type?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export type SummaryStats = {
  netProfit: number;
  currentBankroll: number;
  totalWins: number;
  totalLosses: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalRewardsRedeemed: number;
  totalBonus: number;
  adjustmentTotal: number;
  biggestWin: Pick<Transaction, "id" | "type" | "amount" | "occurredAt" | "note"> & {
    person: string;
    game: string;
  } | null;
  biggestLoss: Pick<Transaction, "id" | "type" | "amount" | "occurredAt" | "note"> & {
    person: string;
    game: string;
  } | null;
  transactionCount: number;
  bestWinningDay: { date: string; netProfit: number } | null;
  worstLosingDay: { date: string; netProfit: number } | null;
  mostProfitableGame: { gameId: number; game: string; iconEmoji?: string | null; netProfit: number } | null;
  leastProfitableGame: { gameId: number; game: string; iconEmoji?: string | null; netProfit: number } | null;
};

export type PersonStats = SummaryStats & {
  person: Person;
  bestGame: { game: string; iconEmoji?: string | null; netProfit: number } | null;
  worstGame: { game: string; iconEmoji?: string | null; netProfit: number } | null;
};

export type GameStats = {
  game: Game;
  totalNetProfit: number;
  totalWins: number;
  totalLosses: number;
  transactionCount: number;
  bestPerson: { person: string; avatarEmoji?: string | null; netProfit: number } | null;
};

export type TimelinePoint = {
  date: string;
  netProfit: number;
  cumulativeNetProfit: number;
  bankroll: number;
  wins: number;
  losses: number;
  deposits: number;
  withdrawals: number;
  rewards: number;
};

export type RewardStats = {
  totalRewardsRedeemed: number;
  foodRewardsRedeemed: number;
  byType: { rewardType: RewardType; amount: number }[];
  recentRewards: {
    id: number;
    person: string;
    game: string;
    type: string;
    amount: number;
    occurredAt: string;
    note?: string | null;
  }[];
};

export type TransactionListResponse = {
  data: Transaction[];
  total: number;
  limit: number;
  offset: number;
};

function getStoredApiKey() {
  return localStorage.getItem("gambling-dashboard-api-key") ?? "";
}

export function getApiKeyForDisplay() {
  return getStoredApiKey();
}

export function saveApiKey(apiKey: string) {
  localStorage.setItem("gambling-dashboard-api-key", apiKey.trim());
}

export function clearApiKey() {
  localStorage.removeItem("gambling-dashboard-api-key");
}

function queryString(query?: Record<string, unknown>) {
  if (!query) return "";
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  const search = params.toString();
  return search ? `?${search}` : "";
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const apiKey = getStoredApiKey();

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (apiKey && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${apiKey}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload && "error" in payload
        ? String((payload as { error: unknown }).error)
        : "Request failed.";
    throw new Error(message);
  }

  return payload as T;
}

export function getPeople() {
  return request<Person[]>("/api/people");
}

export function createPerson(input: Partial<Person>) {
  return request<Person>("/api/people", { method: "POST", body: JSON.stringify(input) });
}

export function updatePerson(id: number, input: Partial<Person>) {
  return request<Person>(`/api/people/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deletePerson(id: number) {
  return request<Person>(`/api/people/${id}`, { method: "DELETE" });
}

export function getGames() {
  return request<Game[]>("/api/games");
}

export function createGame(input: Partial<Game>) {
  return request<Game>("/api/games", { method: "POST", body: JSON.stringify(input) });
}

export function updateGame(id: number, input: Partial<Game>) {
  return request<Game>(`/api/games/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteGame(id: number) {
  return request<Game>(`/api/games/${id}`, { method: "DELETE" });
}

export function getTransactions(query?: TransactionQuery) {
  return request<TransactionListResponse>(`/api/transactions${queryString(query)}`);
}

export function createTransaction(input: TransactionInput) {
  return request<Transaction>("/api/transactions", { method: "POST", body: JSON.stringify(input) });
}

export function updateTransaction(id: number, input: Partial<TransactionInput>) {
  return request<Transaction>(`/api/transactions/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteTransaction(id: number) {
  return request<{ success: boolean }>(`/api/transactions/${id}`, { method: "DELETE" });
}

export function getSummaryStats(query?: TransactionQuery) {
  return request<SummaryStats>(`/api/stats/summary${queryString(query)}`);
}

export function getStatsByPerson(query?: TransactionQuery) {
  return request<PersonStats[]>(`/api/stats/by-person${queryString(query)}`);
}

export function getStatsByGame(query?: TransactionQuery) {
  return request<GameStats[]>(`/api/stats/by-game${queryString(query)}`);
}

export function getTimelineStats(query?: TransactionQuery) {
  return request<TimelinePoint[]>(`/api/stats/timeline${queryString(query)}`);
}

export function getRewardStats(query?: TransactionQuery) {
  return request<RewardStats>(`/api/stats/rewards${queryString(query)}`);
}

export const apiBaseUrl = API_URL;
