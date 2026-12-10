import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
  it('joins class names', () => {
    expect(cn('p-2', 'text-sm')).toBe('p-2 text-sm');
  });

  it('drops falsy values (conditional classes)', () => {
    const isActive = false;
    expect(cn('p-2', isActive && 'bg-brand', undefined, null)).toBe('p-2');
  });

  it('supports the object form', () => {
    expect(cn('p-2', { hidden: true, flex: false })).toBe('p-2 hidden');
  });

  it('lets the later conflicting Tailwind class win (tailwind-merge)', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('bg-brand text-t1', 'bg-surface')).toBe('text-t1 bg-surface');
  });

  it('keeps non-conflicting classes (padding on different axes)', () => {
    expect(cn('px-2', 'py-4')).toBe('px-2 py-4');
  });
});
