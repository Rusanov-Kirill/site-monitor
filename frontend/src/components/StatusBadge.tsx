interface Props {
  status: string;
}

export default function StatusBadge({ status }: Props) {
  const isOnline = status === 'online';
  const isUnknown = status === 'unknown';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
        isOnline
          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
          : isUnknown
          ? 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
          : 'bg-red-500/10 text-red-400 border border-red-500/20'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isOnline ? 'bg-green-400 animate-pulse' : isUnknown ? 'bg-gray-400' : 'bg-red-400'
        }`}
      />
      {isOnline ? 'Онлайн' : isUnknown ? 'Проверка...' : 'Офлайн'}
    </span>
  );
}