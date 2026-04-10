'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { fetchMatchById, fetchCommentary, createCommentary, Match, Commentary } from '@/lib/api';
import { wsClient } from '@/lib/websocket';
import { getSportIcon, getStatusBadge, formatDate } from '@/lib/utils';
import { ArrowLeft, Send, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import CommentaryItem from '@/components/CommentaryItem';

export default function MatchDetailPage() {
  const params = useParams();
  const matchId = Number(params.id);

  const [match, setMatch] = useState<Match | null>(null);
  const [commentary, setCommentary] = useState<Commentary[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const commentaryEndRef = useRef<HTMLDivElement>(null);

  const loadMatch = async () => {
    try {
      setLoading(true);
      const matchData = await fetchMatchById(matchId);
      setMatch(matchData);
      setError(null);
    } catch (err) {
      setError('Failed to load match');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadCommentary = async () => {
    try {
      const commentaryData = await fetchCommentary(matchId, 100);
      setCommentary(commentaryData);
    } catch (err) {
      console.error('Failed to load commentary:', err);
    }
  };

  useEffect(() => {
    loadMatch();
    loadCommentary();

    // Connect to WebSocket
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws';
    wsClient.connect(wsUrl);

    // Subscribe to this match
    wsClient.subscribe(matchId);

    // Listen for commentary updates
    const unsubscribe = wsClient.onCommentary((data) => {
      setCommentary((prev) => [data, ...prev]);
      // Auto-scroll to top (newest first)
      setTimeout(() => {
        commentaryEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    return () => {
      unsubscribe();
      wsClient.unsubscribe(matchId);
    };
  }, [matchId]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      await createCommentary(matchId, {
        message: newComment.trim(),
      });
      setNewComment('');
    } catch (err) {
      console.error('Failed to post comment:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to post comment';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading match details...</p>
        </div>
      </div>
    );
  }

  if (error || !match) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">{error || 'Match not found'}</p>
          <Link
            href="/live"
            className="mt-4 inline-block px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
          >
            Back to Live Matches
          </Link>
        </div>
      </div>
    );
  }

  const sportIcon = getSportIcon(match.sport);
  const statusBadge = getStatusBadge(match.status);

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/live"
        className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary-500 mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Matches
      </Link>

      {/* Match Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{sportIcon}</span>
            <span className="text-lg text-gray-600 dark:text-gray-400 capitalize">
              {match.sport}
            </span>
          </div>
          <span className={statusBadge}>
            {match.status === 'live' ? 'LIVE' : match.status.toUpperCase()}
          </span>
        </div>

        {/* Score Board */}
        <div className="grid grid-cols-3 gap-4 items-center mb-4">
          <div className="text-right">
            <p className="text-xl font-bold text-gray-900 dark:text-white">
              {match.homeTeam}
            </p>
          </div>
          <div className="text-center">
            <div className="text-5xl font-bold text-gray-900 dark:text-white">
              {match.homeScore} - {match.awayScore}
            </div>
          </div>
          <div className="text-left">
            <p className="text-xl font-bold text-gray-900 dark:text-white">
              {match.awayTeam}
            </p>
          </div>
        </div>

        {match.status === 'scheduled' && (
          <div className="text-center text-gray-600 dark:text-gray-400">
            <p>Starts: {formatDate(match.startTime)}</p>
          </div>
        )}

        {match.status === 'finished' && (
          <div className="text-center text-gray-600 dark:text-gray-400">
            <p>Full Time</p>
          </div>
        )}
      </div>

      {/* Commentary Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Commentary
        </h2>

        {/* Comment Form */}
        <form onSubmit={handleSubmitComment} className="mb-6">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              disabled={submitting}
            />
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
            >
              <Send className="h-4 w-4" />
              <span>Post</span>
            </button>
          </div>
        </form>

        {/* Commentary List */}
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {commentary.length === 0 ? (
            <p className="text-center text-gray-600 dark:text-gray-400 py-8">
              No commentary yet. Be the first to comment!
            </p>
          ) : (
            commentary.map((item) => (
              <CommentaryItem key={item.id} commentary={item} />
            ))
          )}
          <div ref={commentaryEndRef} />
        </div>
      </div>
    </div>
  );
}
