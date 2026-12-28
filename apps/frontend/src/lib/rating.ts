export const TIERS = [
  { min: 3000, name: 'Legendary Grandmaster', badge: 'LGM', color: 'var(--color-danger)', className: 'tier-lgm', bg: 'rgba(239, 68, 68, 0.15)' },
  { min: 2600, name: 'International Grandmaster', badge: 'IGM', color: 'var(--color-danger)', className: 'tier-gm', bg: 'rgba(239, 68, 68, 0.15)' },
  { min: 2400, name: 'Grandmaster',           badge: 'GM',  color: 'var(--color-danger)', className: 'tier-gm',  bg: 'rgba(239, 68, 68, 0.15)' },
  { min: 2300, name: 'International Master',  badge: 'IM',  color: 'var(--color-warning)', className: 'tier-im',  bg: 'rgba(249, 115, 22, 0.15)' },
  { min: 2100, name: 'Master',                badge: 'M',   color: 'var(--color-warning)', className: 'tier-m',   bg: 'rgba(249, 115, 22, 0.15)' },
  { min: 1900, name: 'Candidate Master',      badge: 'CM',  color: 'var(--color-accent)', className: 'tier-cm',  bg: 'rgba(168, 85, 247, 0.15)' },
  { min: 1600, name: 'Expert',                badge: 'EXP', color: 'var(--color-info)', className: 'tier-exp', bg: 'rgba(59, 130, 246, 0.15)' },
  { min: 1400, name: 'Specialist',            badge: 'SPEC',color: 'var(--color-success)', className: 'tier-spec',bg: 'rgba(16, 185, 129, 0.15)' },
  { min: 1200, name: 'Pupil',                 badge: 'PUP', color: 'var(--color-info)', className: 'tier-pup', bg: 'rgba(6, 182, 212, 0.15)' },
  { min: 1,    name: 'Newbie',                badge: 'NEW', color: 'var(--color-text-muted)', className: 'tier-new', bg: 'rgba(148, 163, 184, 0.1)' }
];

export const UNRATED_TIER = { min: 0, name: 'Unrated', badge: 'UR', color: 'var(--color-text-muted)', className: 'tier-unrated', bg: 'rgba(148, 163, 184, 0.1)' };

export type Tier = (typeof TIERS)[number];

export function getTier(rating: unknown): Tier {
  const value = parseInt(String(rating), 10);
  return value > 0 ? TIERS.find(tier => value >= tier.min)! : UNRATED_TIER;
}

export function getTierByName(name?: string | null): Tier {
  const rank = (name || '').toLowerCase();
  if (!rank || rank.includes('unrated') || rank.includes('chưa')) return UNRATED_TIER;
  // "Candidate Master" contains "master", so it is tested first.
  const order: [string, number][] = [['legendary', 0], ['grandmaster', 2], ['candidate', 5], ['master', 4],
    ['expert', 6], ['specialist', 7], ['pupil', 8], ['newbie', 9]];
  const found = order.find(([word]) => rank.includes(word));
  return found ? TIERS[found[1]] : UNRATED_TIER;
}
