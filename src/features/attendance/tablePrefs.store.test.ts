import { expect, it } from 'vitest';
import { useTablePrefs } from './tablePrefs.store';

it('restores only sort and page size across visits', async () => {
  useTablePrefs.getState().save({ pageSize: 25, sort: 'student:desc' });
  const saved = localStorage.getItem('attendly-table')!;
  expect(JSON.parse(saved).state).toEqual({ pageSize: 25, sort: 'student:desc' });
  useTablePrefs.setState({ pageSize: 10, sort: 'date:desc' });
  localStorage.setItem('attendly-table', saved);
  await useTablePrefs.persist.rehydrate();
  expect(useTablePrefs.getState()).toMatchObject({ pageSize: 25, sort: 'student:desc' });
});
