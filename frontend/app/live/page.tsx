'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchMatches, filterMatchesByStatus, Match } from '@/lib/api';
import MatchCard from '@/components/MatchCard';
import SportFilter from '@/components/SportFilter';
import { wsClient } from '@/lib/websocket';
import { AlertCircle } from 'lucide-react';
import { calculateLiveMinute } from '@/lib/utils';

export default function LiveMatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liveMinutes, setLiveMinutes] = useState<Record<number, number>>({});
  const [selectedSport, setSelectedSport] = useState<string | null>(null);
  const matchesRef = useRef(matches);
  const subscribedIdsRef = useRef<Set<number>>(new Set());

  // Keep ref in sync
  useEffect(() => {
    matchesRef.current = matches;
  }, [matches]);

  const loadMatches = useCallback(async () => {
    try {
      const allMatches = await fetchMatches(100, selectedSport ?? undefined, 'live');
      setMatches(allMatches);
      setError(null);
    } catch (err) {
      setError('Failed to load matches');
      console.error(err);
    }
  }, [selectedSport]);

  const syncMatchStatus = useCallback(async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/matches/sync-status`, {
        method: 'POST',
      });
      // After sync, reload matches silently (no loading state)
      const refreshedMatches = await fetchMatches(100, selectedSport ?? undefined, 'live');
      setMatches(refreshedMatches);
    } catch (err) {
      console.error('Failed to sync match status:', err);
    }
  }, [selectedSport]);

  // Manage WebSocket subscriptions
  const manageSubscriptions = useCallback((currentMatches: Match[]) => {
    const currentIds = new Set(currentMatches.map((m) => m.id));
    const prevIds = subscribedIdsRef.current;

    // Unsubscribe from matches no longer in the list
    prevIds.forEach((id) => {
      if (!currentIds.has(id)) {
        wsClient.unsubscribe(id);
        prevIds.delete(id);
      }
    });

    // Subscribe to new matches
    currentIds.forEach((id) => {
      if (!prevIds.has(id)) {
        wsClient.subscribe(id);
        prevIds.add(id);
      }
    });
  }, []);

  useEffect(() => {
    // Reload matches when sport filter changes
    const initialize = async () => {
      setLoading(true);
      await loadMatches();
      setLoading(false);
    };
    initialize();
  }, [selectedSport, loadMatches]);

  useEffect(() => {
    // Connect to WebSocket for real-time updates
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws';
    wsClient.connect(wsUrl);

    // Listen for match updates
    const unsubscribe = wsClient.onMatchUpdate((data) => {
      setMatches((prev) => {
        const exists = prev.find((m) => m.id === data.id);
        if (exists) {
          return prev.map((m) => (m.id === data.id ? data : m));
        }
        if (data.status === 'live') {
          return [data, ...prev];
        }
        return prev;
      });
    });

    // Subscribe to new live matches whenever matches change
    const subscriptionInterval = setInterval(() => {
      manageSubscriptions(matchesRef.current);
    }, 2000);

    // Update live minutes every second (fast updates for minute display)
    const minuteInterval = setInterval(() => {
      setLiveMinutes((prev) => {
        const newMinutes: Record<number, number> = {};
        matchesRef.current.forEach((match) => {
          const minute = calculateLiveMinute(match.startTime, match.endTime);
          if (minute !== null) {
            newMinutes[match.id] = minute;
          }
        });
        return newMinutes;
      });
    }, 1000);

    // Sync match status every 30 seconds (silent background sync)
    const syncInterval = setInterval(() => {
      syncMatchStatus();
    }, 30000);

    return () => {
      unsubscribe();
      subscribedIdsRef.current.forEach((matchId) => {
        wsClient.unsubscribe(matchId);
      });
      clearInterval(minuteInterval);
      clearInterval(syncInterval);
      clearInterval(subscriptionInterval);
    };
  }, [loadMatches, syncMatchStatus, manageSubscriptions]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading live matches...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
          <button
            onClick={loadMatches}
            className="mt-4 px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Live Matches
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Watch matches happening right now
        </p>
      </div>

      <SportFilter selectedSport={selectedSport} onSportChange={setSelectedSport} />

      {matches.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            No live matches at the moment
          </p>
          <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
            Check back later or browse upcoming matches
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {matches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              liveMinute={liveMinutes[match.id]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
