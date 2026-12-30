import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Connect } from 'vite';
import {
  registerRows,
  saveMark,
  saveStudent,
  seedSchool,
  InputError,
  type School,
} from '../src/data/school';
import { summary, trend, classWise, breakdown } from '../src/data/stats';
import { records, atRisk } from '../src/data/records';
import classes from '../src/mocks/data/classes.json';

function roster({ students }: School, params: URLSearchParams) {
  const { classId, section, q } = Object.fromEntries(params);
  const text = q?.trim().toLowerCase();
  return students.filter(
    (student) =>
      (!classId || classId === student.classId) &&
      (!section ||
        classes.some((room) => room.id === student.classId && room.section === section)) &&
      (!text ||
        student.name.toLowerCase().includes(text) ||
        student.rollNo.toLowerCase().includes(text)),
  );
}

const queries: Record<string, (school: School, params: URLSearchParams) => unknown> = {
  '/api/classes': () => classes,
  '/api/students': roster,
  '/api/students/at-risk': atRisk,
  '/api/attendance/summary': summary,
  '/api/attendance/trend': trend,
  '/api/attendance/class-wise': classWise,
  '/api/attendance/breakdown': breakdown,
  '/api/attendance/records': records,
  '/api/attendance/register': registerRows,
};

async function json(req: Connect.IncomingMessage) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    throw new InputError('Expected JSON');
  req.setEncoding('utf8');
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 8192) throw new InputError('Request too large');
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new InputError('Invalid JSON');
  }
}

export function localApi(file = resolve('.attendly.local')): Connect.NextHandleFunction {
  function persist(school: School) {
    const tmp = file + '.tmp';
    writeFileSync(tmp, JSON.stringify(school), { mode: 0o600 });
    renameSync(tmp, file);
  }
  return async (req, res, next) => {
    if (!req.url?.startsWith('/api/')) return next();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    function send(code: number, value: unknown) {
      res.statusCode = code;
      res.end(JSON.stringify(value));
    }
    try {
      const host = req.headers.host;
      if (
        !host ||
        !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
        !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '') ||
        (req.headers.origin && req.headers.origin !== 'http://' + host)
      )
        return send(403, { message: 'Local access only' });
      const { pathname, searchParams } = new URL(req.url, 'http://localhost');
      const read = req.method === 'GET' ? queries[pathname] : undefined;
      const add = req.method === 'POST' && pathname === '/api/students';
      const edit = req.method === 'PUT' && pathname.match(/^\/api\/students\/([\w-]+)$/);
      const mark = req.method === 'PUT' && pathname === '/api/attendance/marks';
      if (!read && !add && !edit && !mark) return send(404, { message: 'Unknown endpoint' });
      const body = read ? undefined : await json(req);
      // No awaits between reading and atomically replacing this single-process store.
      if (!existsSync(file)) persist(seedSchool());
      const school: School = JSON.parse(readFileSync(file, 'utf8'));
      if (read) return send(200, read(school, searchParams));
      const result = mark
        ? saveMark(school, body)
        : saveStudent(school, body, edit ? edit[1] : undefined);
      persist(school);
      send(add ? 201 : 200, result);
    } catch (error) {
      if (error instanceof InputError) return send(400, { message: error.message });
      send(500, { message: 'Could not access local attendance data.' });
    }
  };
}
