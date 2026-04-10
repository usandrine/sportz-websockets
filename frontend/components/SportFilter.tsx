interface SportFilterProps {
  selectedSport: string | null;
  onSportChange: (sport: string | null) => void;
}

const SPORTS = [
  { key: null, label: 'All', icon: '🏆' },
  { key: 'football', label: 'Football', icon: '⚽' },
  { key: 'basketball', label: 'Basketball', icon: '🏀' },
  { key: 'cricket', label: 'Cricket', icon: '🏏' },
];

export default function SportFilter({ selectedSport, onSportChange }: SportFilterProps) {
  return (
    <div className="flex space-x-2 overflow-x-auto pb-2 mb-6">
      {SPORTS.map((sport) => (
        <button
          key={sport.key ?? 'all'}
          onClick={() => onSportChange(sport.key)}
          className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all whitespace-nowrap ${
            selectedSport === sport.key
              ? 'bg-primary-500 text-white shadow-md'
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="mr-1">{sport.icon}</span>
          {sport.label}
        </button>
      ))}
    </div>
  );
}
