import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the brand heading', () => {
    render(<App />);

    // getByRole finds elements the way assistive technology does: by role + accessible name
    expect(screen.getByRole('heading', { level: 1, name: 'Attendly' })).toBeInTheDocument();
  });

  it('renders the Button preview (temporary, removed with the app shell)', () => {
    render(<App />);

    expect(screen.getByRole('button', { name: 'Apply filters' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reset filters' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
    // 7 buttons in the preview
    expect(screen.getAllByRole('button')).toHaveLength(7);
  });
});
