/** Same tiers as UserRating.get_tier_info in backend/ranking/models/rating.py; the colours are in theme.css. */
export const TIERS = [
  { min: 3000, name: 'Legendary Grandmaster', badge: 'LGM', color: 'var(--tier-gm)', className: 'tier-gm' },
  { min: 2600, name: 'International Grandmaster', badge: 'IGM', color: 'var(--tier-gm)', className: 'tier-gm' },
  { min: 2400, name: 'Grandmaster', badge: 'GM', color: 'var(--tier-gm)', className: 'tier-gm' },
  { min: 2300, name: 'International Master', badge: 'IM', color: 'var(--tier-m)', className: 'tier-m' },
  { min: 2100, name: 'Master', badge: 'M', color: 'var(--tier-m)', className: 'tier-m' },
  { min: 1900, name: 'Candidate Master', badge: 'CM', color: 'var(--tier-cm)', className: 'tier-cm' },
  { min: 1600, name: 'Expert', badge: 'EXP', color: 'var(--tier-exp)', className: 'tier-exp' },
  { min: 1400, name: 'Specialist', badge: 'SPEC', color: 'var(--tier-spec)', className: 'tier-spec' },
  { min: 1200, name: 'Pupil', badge: 'PUP', color: 'var(--tier-pup)', className: 'tier-pup' },
  { min: 1, name: 'Newbie', badge: 'NEW', color: 'var(--tier-new)', className: 'tier-new' },
];

const UNRATED_TIER = { min: 0, name: 'Unrated', badge: 'UR', color: 'var(--tier-new)', className: 'tier-new' };

export type Tier = (typeof TIERS)[number];

export function getTier(rating: unknown): Tier {
  const value = parseInt(String(rating), 10);
  return value > 0 ? TIERS.find(tier => value >= tier.min)! : UNRATED_TIER;
}

/** "≥ 3000", "1400 - 1599" or "< 1200". */
export function tierRange(tier: Tier): string {
  const next = TIERS[TIERS.indexOf(tier) - 1];
  return !next ? `≥ ${tier.min}` : tier.min <= 1 ? `< ${next.min}` : `${tier.min} - ${next.min - 1}`;
}
