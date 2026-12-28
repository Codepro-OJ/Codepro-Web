import { createElement, Fragment, type ReactNode } from 'react';
import { EMOJI_TO_FLATICON } from '@/lib/icon-map';
import { getLang, t } from '@/lib/i18n';

// Host text is translated and its emojis become icons while React renders it.
// The old DOM walkers (icons.js, i18n.js) replace nodes React owns, so they must not run here.
const RAW_TAGS = new Set(['script', 'style', 'code', 'pre', 'svg', 'noscript', 'textarea']);
const TEXT_ONLY_TAGS = new Set(['option', 'title']);
const TEXT_PROPS = ['placeholder', 'title', 'aria-label'];
const EMOJI = new RegExp(
  Object.keys(EMOJI_TO_FLATICON).sort((a, b) => b.length - a.length).join('|'), 'gu',
);

function withIcons(text: string): ReactNode {
  const matches = [...text.matchAll(EMOJI)];
  if (!matches.length) return text;
  const solo = text.trim().length <= 4 && !text.trim().replace(EMOJI, '');
  const parts: ReactNode[] = [];
  let position = 0;
  for (const match of matches) {
    const { icon, color } = EMOJI_TO_FLATICON[match[0]];
    parts.push(text.slice(position, match.index), createElement('i', {
      className: `fi ${icon} ${solo ? 'cp-single-icon' : 'cp-inline-icon'}`, style: { color }, 'aria-hidden': true,
    }));
    position = match.index + match[0].length;
  }
  parts.push(text.slice(position));
  return createElement(Fragment, null, ...parts);
}

type Props = Record<string, unknown>;

export function localize(type: unknown, props: Props): Props {
  if (typeof type !== 'string' || props.translate === 'no') return props;
  const next = { ...props };
  if (getLang() !== 'vi') {
    for (const name of TEXT_PROPS) if (typeof next[name] === 'string') next[name] = t(next[name]);
  }
  if (RAW_TAGS.has(type)) return next;
  const convert = (child: unknown) => {
    if (typeof child !== 'string') return child;
    return TEXT_ONLY_TAGS.has(type) ? t(child) : withIcons(t(child));
  };
  if (Array.isArray(next.children)) next.children = next.children.map(convert);
  else if (typeof next.children === 'string') next.children = convert(next.children);
  return next;
}
