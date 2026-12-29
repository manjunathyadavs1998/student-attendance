import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ATTENDANCE_STATUSES } from '@/types/attendance';
import { StatusBadge } from './StatusBadge';

it('exposes each attendance status as text in a labelled table', () => {
  render(
    <Table>
      <TableCaption>Student attendance</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ATTENDANCE_STATUSES.map((status) => (
          <TableRow key={status}>
            <TableCell>
              <StatusBadge status={status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>,
  );

  const table = within(screen.getByRole('table', { name: 'Student attendance' }));
  expect(table.getByRole('columnheader', { name: 'Status' })).toHaveAttribute('scope', 'col');
  for (const name of ['Present', 'Absent', 'Late']) {
    expect(table.getByRole('cell', { name })).toBeVisible();
  }
});
