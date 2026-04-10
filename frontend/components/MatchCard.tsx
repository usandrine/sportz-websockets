import { Match } from '@/lib/api';
import { getSportIcon, getStatusBadge, formatDate, formatMatchTime, calculateLiveMinute } from '@/lib/utils';
import Link from 'next/link';

interface MatchCardProps {
  match: Match;
  liveMinute?: number;
}

export default function MatchCard({ match, liveMinute }: MatchCardProps) {
  const sportIcon = getSportIcon(match.sport);
  const statusBadge = getStatusBadge(match.status);

  return (
    <Link href={`/match/${match.id}`}>
      <div className="match-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="text-xl">{sportIcon}</span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {match.championship}
              </span>
              <span className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                {match.sport}
              </span>
            </div>
          </div>
          <span className={statusBadge}>
            {match.status === 'live' ? (
              <span className="flex items-center space-x-1">
                <span className="animate-pulse h-2 w-2 bg-red-500 rounded-full"></span>
                <span>LIVE</span>
                {liveMinute && (
                  <span className="text-xs font-bold">{liveMinute}'</span>
                )}
              </span>
            ) : match.status === 'scheduled' ? (
              formatMatchTime(match.startTime)
            ) : (
              match.status.toUpperCase()
            )}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">
                {match.homeTeam}
              </p>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mx-4">
              {match.homeScore}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">
                {match.awayTeam}
              </p>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mx-4">
              {match.awayScore}
            </div>
          </div>
        </div>

        {match.status === 'scheduled' && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              {formatDate(match.startTime)}
            </p>
          </div>
        )}

        {match.status === 'finished' && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Full Time
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}
