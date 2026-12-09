import { AppView } from '../types/order';

export const VIEW_PATHS: Record<AppView, string> = {
  checkout: '/pay',
  menu: '/menu',
  ticket: '/ticket',
  history: '/history',
  kotlin: '/kotlin',
};

export function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim().replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed.toLowerCase();
}

export function getViewFromPath(pathname: string): AppView {
  const normalized = normalizePathname(pathname);
  switch (normalized) {
    case '/menu':
      return 'menu';
    case '/ticket':
      return 'ticket';
    case '/history':
      return 'history';
    case '/kotlin':
      return 'kotlin';
    case '/pay':
    case '/':
    default:
      return 'checkout';
  }
}

export function getPathForView(view: AppView): string {
  return VIEW_PATHS[view] ?? '/pay';
}
