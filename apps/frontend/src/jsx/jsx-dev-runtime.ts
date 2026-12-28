import * as runtime from 'react/jsx-dev-runtime';
import { localize } from './localize';

export { Fragment } from 'react/jsx-dev-runtime';
export type { JSX } from 'react';

export const jsxDEV: typeof runtime.jsxDEV = (type, props, ...rest) => runtime.jsxDEV(type, localize(type, props as never), ...rest);
