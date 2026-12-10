import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('calls onClick when clicked', async () => {
    const user = userEvent.setup(); // simulates a real user: pointer events, focus, keyboard
    const onClick = vi.fn(); // a spy: records how it was called
    render(<Button onClick={onClick}>Save</Button>);

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('can be activated from the keyboard (Tab to focus, Enter to press)', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('applies variant classes, and a className prop overrides defaults (cn + tailwind-merge)', () => {
    render(
      <Button variant="outline" className="h-12">
        Reset
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Reset' });
    expect(button).toHaveClass('border-input'); // from variant="outline"
    expect(button).toHaveClass('h-12'); // from className…
    expect(button).not.toHaveClass('h-9'); // …replacing the default size's h-9
  });

  it('asChild renders the child element with the button styles (no nested <button>)', () => {
    render(
      <Button asChild>
        <a href="/students">Students</a>
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Students' });
    expect(link).toHaveAttribute('href', '/students');
    expect(link).toHaveClass('bg-primary');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
