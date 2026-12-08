import { StatusBadge } from '../common/StatusBadge';
import { getIntentBadgeProps } from '../../utils/badgeMaps';

export function IntentBadge({ score = 0, classification, showBar = true }) {
  const numericScore = Math.max(0, Math.min(100, Number(score) || 0));
  const resolvedClassification =
    classification ||
    (numericScore >= 70 ? 'High Intent' : numericScore >= 40 ? 'Medium Intent' : 'Low Intent');
  const { label, variant } = getIntentBadgeProps(resolvedClassification);

  const barModifier =
    resolvedClassification === 'High Intent'
      ? 'high'
      : resolvedClassification === 'Medium Intent'
        ? 'medium'
        : 'low';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '132px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <span className="tabular-nums" style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>
          {numericScore} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>/ 100</span>
        </span>
        <StatusBadge variant={variant}>{label}</StatusBadge>
      </div>
      {showBar && (
        <div className="mp-progress" aria-hidden="true">
          <div
            className={`mp-progress__fill mp-progress__fill--${barModifier}`}
            style={{ width: `${numericScore}%` }}
          />
        </div>
      )}
    </div>
  );
}
