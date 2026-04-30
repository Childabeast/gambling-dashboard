import { statsQuerySchema } from "../lib/validation";
import {
  getRewardStats,
  getStatsByGame,
  getStatsByPerson,
  getSummaryStats,
  getTimelineStats
} from "../services/stats.service";

export function parseStatsFilters(query: unknown) {
  return statsQuerySchema.parse(query);
}

export async function summaryStats(query: unknown) {
  return getSummaryStats(parseStatsFilters(query));
}

export async function statsByPerson(query: unknown) {
  return getStatsByPerson(parseStatsFilters(query));
}

export async function statsByGame(query: unknown) {
  return getStatsByGame(parseStatsFilters(query));
}

export async function timelineStats(query: unknown) {
  return getTimelineStats(parseStatsFilters(query));
}

export async function rewardStats(query: unknown) {
  return getRewardStats(parseStatsFilters(query));
}
