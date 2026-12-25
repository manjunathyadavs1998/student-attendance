import { expect, it } from 'vitest';
import { apply, filtersReducer, reset, updateDraft } from './filters.slice';

it('starts unfiltered and merges edits without changing previous state', () => {
  const initial = filtersReducer(undefined, { type: 'init' });
  const first = filtersReducer(initial, updateDraft({ classId: '6-A', section: 'A' }));
  const next = filtersReducer(first, updateDraft({ studentId: 's001', status: 'late' }));

  expect(initial).toEqual({ draft: {}, applied: {} });
  expect(first.draft).toEqual({ classId: '6-A', section: 'A' });
  expect(next.draft).toEqual({ ...first.draft, studentId: 's001', status: 'late' });
  expect(next.applied).toBe(initial.applied);
});

it('keeps the applied date range stable until the next Apply', () => {
  const range = { from: '2026-12-01', to: '2026-12-14' };
  const draft = filtersReducer(undefined, updateDraft(range));
  const saved = filtersReducer(draft, apply());
  const edited = filtersReducer(saved, updateDraft({ to: '2026-12-18' }));

  expect(edited.applied).toBe(saved.applied);
  expect(edited.applied).toEqual(range);
  expect(filtersReducer(edited, apply()).applied).toEqual({ ...range, to: '2026-12-18' });
});

it('clears one field without losing the other filters', () => {
  const draft = filtersReducer(undefined, updateDraft({ classId: '6-A', status: 'late' }));
  const saved = filtersReducer(draft, apply());
  const cleared = filtersReducer(saved, updateDraft({ status: undefined }));

  expect(cleared.draft).toStrictEqual({ classId: '6-A' });
  expect(cleared.applied.status).toBe('late');
  expect(filtersReducer(cleared, apply()).applied).toStrictEqual({ classId: '6-A' });
});

it('resets both applied filters and unsaved edits immediately', () => {
  const draft = filtersReducer(undefined, updateDraft({ status: 'absent' }));
  const saved = filtersReducer(draft, apply());
  const edited = filtersReducer(saved, updateDraft({ status: 'present' }));

  expect(filtersReducer(edited, reset())).toEqual({ draft: {}, applied: {} });
});
