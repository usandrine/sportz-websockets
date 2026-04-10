import { Commentary } from '@/lib/api';
import { formatDate } from '@/lib/utils';

interface CommentaryItemProps {
  commentary: Commentary;
}

export default function CommentaryItem({ commentary }: CommentaryItemProps) {
  const getEventIcon = (eventType: string | null) => {
    if (!eventType) return '💬';

    const eventIcons: Record<string, string> = {
      goal: '⚽',
      yellow_card: '🟨',
      red_card: '🟥',
      substitution: '🔄',
      penalty: '🎯',
      corner: '🚩',
      foul: '⚠️',
      offside: '📍',
      wicket: '🏏',
      four: '4️⃣',
      six: '6️⃣',
      wide: '↔️',
      no_ball: '⚾',
      timeout: '⏸️',
      period_start: '▶️',
      period_end: '⏹️',
      match_start: '🏁',
      half_time: '⏱️',
      full_time: '🏆',
    };

    return eventIcons[eventType.toLowerCase()] || '💬';
  };

  const eventIcon = getEventIcon(commentary.eventType);

  return (
    <div className="border-l-4 border-primary-500 pl-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded">
      <div className="flex items-start justify-between mb-1">
        <div className="flex items-center space-x-2">
          <span className="text-lg">{eventIcon}</span>
          {commentary.minute && (
            <span className="text-sm font-semibold text-primary-500">
              {commentary.minute}'
            </span>
          )}
          {commentary.period && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {commentary.period}
            </span>
          )}
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {formatDate(commentary.createdAt)}
        </span>
      </div>

      {commentary.actor && (
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {commentary.actor}
          {commentary.team && (
            <span className="text-gray-500 dark:text-gray-400 ml-1">
              ({commentary.team})
            </span>
          )}
        </p>
      )}

      <p className="text-gray-900 dark:text-white">{commentary.message}</p>

      {commentary.tags && commentary.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {commentary.tags.map((tag, index) => (
            <span
              key={index}
              className="text-xs bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-1 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
