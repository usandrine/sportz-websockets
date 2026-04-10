'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchMatches, Match } from '@/lib/api';
import MatchCard from '@/components/MatchCard';
import SportFilter from '@/components/SportFilter';
import { AlertCircle } from 'lucide-react';

export default function UpcomingMatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSport, setSelectedSport] = useState<string | null>(null);

  const loadMatches = useCallback(async () => {
    try {
      setLoading(true);

      // First sync status with backend
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/matches/sync-status`, {
        method: 'POST',
      });

      // Then fetch updated matches
      const upcomingMatches = await fetchMatches(100, selectedSport ?? undefined, 'scheduled');
      setMatches(upcomingMatches);
      setError(null);
    } catch (err) {
      setError('Failed to load matches');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedSport]);

  useEffect(() => {
    loadMatches();
  }, [selectedSport, loadMatches]);

  useEffect(() => {
    // Auto-refresh every 15 seconds to catch matches that just went live
    const refreshInterval = setInterval(() => {
      loadMatches();
    }, 15000);

    return () => {
      clearInterval(refreshInterval);
    };
  }, [loadMatches]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading upcoming matches...</p>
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
          Upcoming Matches
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Matches scheduled to start soon
        </p>
      </div>

      <SportFilter selectedSport={selectedSport} onSportChange={setSelectedSport} />

      {matches.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            No upcoming matches scheduled
          </p>
          <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
            Check back later for new matches
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
}
