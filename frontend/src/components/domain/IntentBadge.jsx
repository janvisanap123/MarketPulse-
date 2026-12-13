import Badge from '../common/Badge';

export default function IntentBadge({ level = 'Low', score = 0 }) {
  const tone =
    level === 'High' ? 'dark' : level === 'Medium' ? 'gold' : 'neutral';

  return (
    <Badge tone={tone} className="font-data">
      {level} · {Number(score) || 0}/100
    </Badge>
  );
}
