import type { CSSProperties } from 'react';
import { NAME_TO_FLATICON } from '@/lib/icon-map';

interface IconProps {
  name: string;
  /** Pixels or a CSS length. */
  size?: number | string;
  color?: string;
  className?: string;
  style?: CSSProperties;
}

export function Icon({ name, size, color, className = '', style }: IconProps) {
  const icon = name.startsWith('fi-') ? name : NAME_TO_FLATICON[name] || `fi-rr-${name}`;
  return <i className={`fi ${icon} ${className}`} aria-hidden="true" style={{ fontSize: size, color, ...style }} />;
}
