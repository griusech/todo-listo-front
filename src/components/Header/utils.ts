export { isStandalonePath } from './constants';

export function getUserInitial(user: { name?: string } | null): string {
  return (user?.name || 'U')[0].toUpperCase();
}
