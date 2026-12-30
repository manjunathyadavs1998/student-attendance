// @vitest-environment node
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { it, expect } from 'vitest';
import { localApi } from '../../server/localApi';

it('persists student edits and corrected attendance across local API restarts', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'attendly-test-'));
  const file = join(dir, 'school.json');
  async function start() {
    const api = localApi(file);
    const server = createServer((req, res) => api(req, res, () => res.end()));
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw Error('No port');
    const url = 'http://127.0.0.1:' + addr.port + '/api';
    return {
      server,
      request: (path: string, method = 'GET', body?: object) =>
        fetch(url + path, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
    };
  }
  let app = await start();
  try {
    const data = { name: 'Riya', classId: '6-A', rollNo: 'TEST-9000' };
    const { id } = await (await app.request('/students', 'POST', data)).json();
    expect(id).toBeTruthy();
    expect((await app.request('/students', 'POST', data)).status).toBe(400);
    expect((await app.request('/students/' + id, 'PUT', { ...data, name: 'Riya Shah' })).ok).toBe(
      true,
    );
    const mark = { studentId: id, date: '2020-01-01', status: 'late' };
    await app.request('/attendance/marks', 'PUT', mark);
    await app.request('/attendance/marks', 'PUT', { ...mark, status: 'present' });
    app.server.close();
    app = await start();
    const page = await (await app.request('/attendance/records?studentId=' + id)).json();
    expect(page).toMatchObject({
      total: 1,
      items: [{ status: 'present', student: { name: 'Riya Shah' } }],
    });
    expect(await (await app.request('/attendance/summary?studentId=' + id)).json()).toMatchObject({
      total: 1,
      present: 1,
    });
  } finally {
    app.server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
