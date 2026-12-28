import * as runtime from 'react/jsx-runtime';
import { localize } from './localize';

export { Fragment } from 'react/jsx-runtime';
export type { JSX } from 'react';

export const jsx: typeof runtime.jsx = (type, props, key) => runtime.jsx(type, localize(type, props as never), key);
export const jsxs: typeof runtime.jsxs = (type, props, key) => runtime.jsxs(type, localize(type, props as never), key);
