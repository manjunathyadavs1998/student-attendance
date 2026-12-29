import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { StudentAvatar } from './StudentAvatar';

it.each([
  ['Arjun Patel', 'AP'],
  ['  aanya   Devi  sharma ', 'AS'],
  ['Meera', 'M'],
  ['A\u0301sha Rao', 'A\u0301R'],
  ['  ', '?'],
])('renders initials for "%s"', (name, initials) => {
  render(<StudentAvatar student={{ id: 's001', name }} />);
  expect(screen.getByText(initials)).toBeVisible();
});

it('keeps the color tied to the student ID across name changes and reused rows', () => {
  const avatar = (id: string, name: string) => <StudentAvatar student={{ id, name }} />;
  const { rerender } = render(avatar('s001', 'Arjun Patel'));
  const firstColor = screen.getByText('AP').style.backgroundColor;
  expect(firstColor).toBeTruthy();

  rerender(avatar('s002', 'Arjun Patel'));
  expect(screen.getByText('AP').style.backgroundColor).not.toBe(firstColor);

  rerender(avatar('s001', 'Arjun Rao'));
  expect(screen.getByText('AR').style.backgroundColor).toBe(firstColor);
});
