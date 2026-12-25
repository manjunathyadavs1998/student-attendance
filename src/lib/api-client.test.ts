import { getResponse } from 'msw';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { classStudentHandlers } from '@/mocks/handlers/classes-students';
import type { StudentsQuery } from '@/types/api';
import type { Student } from '@/types/attendance';
import { ApiError, apiFetch } from './api-client';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', undefined);
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('uses /api by default and passes typed filters to the student handler', async () => {
  fetchMock.mockImplementation(async (url, init) => {
    const response = await getResponse(classStudentHandlers, new Request(url, init));
    if (!response) throw new Error('No matching handler');
    return response;
  });
  const params: StudentsQuery = { classId: '6-A', section: undefined, q: 'Arjun Patel' };
  const students = await apiFetch<Student[]>('/students', { params });
  expect(students).toEqual([expect.objectContaining({ id: 's001' })]);
});

it('preserves a custom API prefix and encodes search text and numeric parameters', async () => {
  vi.stubEnv('VITE_API_URL', 'https://example.test/v1/');
  fetchMock.mockResolvedValue(Response.json([]));
  await apiFetch('students', { params: { q: 'A&B + C', threshold: 0 } });
  expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
    'https://example.test/v1/students?q=A%26B+%2B+C&threshold=0',
  );
});

it('forwards request options and accepts no-content responses', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
  const options = { method: 'DELETE', signal: new AbortController().signal };
  await expect(apiFetch<void>('/students/s001', options)).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith(expect.any(URL), options);
});

it('exposes the HTTP status and structured error details', async () => {
  const body = { message: 'Invalid date', field: 'from' };
  fetchMock.mockResolvedValue(Response.json(body, { status: 400 }));
  const result = apiFetch('/attendance/records');
  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({ status: 400, message: body.message, body });
});

it.each([
  ['Unavailable', 'Unavailable'],
  ['', 'HTTP 503'],
])('handles non-JSON error bodies (%s)', async (body, message) => {
  fetchMock.mockResolvedValue(new Response(body, { status: 503 }));
  await expect(apiFetch('/classes')).rejects.toMatchObject({ status: 503, message });
});

it('preserves cancellation errors', async () => {
  const error = new DOMException('Aborted', 'AbortError');
  fetchMock.mockRejectedValue(error);
  await expect(apiFetch('/classes')).rejects.toBe(error);
});
