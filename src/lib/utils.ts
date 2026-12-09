import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Build a className string from conditional pieces, then resolve Tailwind conflicts.
 *
 * - `clsx` handles conditionals: `cn('p-2', isActive && 'bg-brand', { hidden: !open })`
 * - `twMerge` keeps the *last* of conflicting utilities: `cn('p-2', 'p-4')` → `'p-4'`
 *
 * That second part is what lets a component accept a `className` prop that
 * overrides its defaults: `cn('rounded-lg p-4', className)`.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
