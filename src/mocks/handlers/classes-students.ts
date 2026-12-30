import { http, HttpResponse } from 'msw';
import classes from '../data/classes.json';
import { seedSchool, saveStudent, today, registerRows, saveMark } from '../../data/school';
const seedDate = today();
export const school = seedSchool();
export function mockSchool() {
  return today() === seedDate ? school : seedSchool();
}
const students = school.students;

async function writeStudent(request: Request, id?: string) {
  try {
    return HttpResponse.json(saveStudent(school, await request.json(), id));
  } catch (error) {
    return HttpResponse.json(
      { message: error instanceof Error ? error.message : 'Invalid student' },
      { status: 400 },
    );
  }
}

// Section belongs to the classroom, so look it up by the student's class ID.
const sectionByClass = new Map(classes.map(({ id, section }) => [id, section]));

export const classStudentHandlers = [
  http.get('/api/attendance/register', ({ request }) =>
    HttpResponse.json(registerRows(school, new URL(request.url).searchParams)),
  ),
  http.put('/api/attendance/marks', async ({ request }) => {
    try {
      return HttpResponse.json(saveMark(school, await request.json()));
    } catch {
      return HttpResponse.json({ message: 'Invalid mark' }, { status: 400 });
    }
  }),
  http.post('/api/students', ({ request }) => writeStudent(request)),
  http.put('/api/students/:id', ({ request, params }) => writeStudent(request, String(params.id))),
  http.get('/api/classes', () => HttpResponse.json(classes)),

  http.get('/api/students', ({ request }) => {
    const params = new URL(request.url).searchParams;
    const classId = params.get('classId');
    const section = params.get('section');
    const query = params.get('q')?.trim().toLowerCase();

    const matches = students.filter((student) => {
      if (classId && student.classId !== classId) return false;
      if (section && sectionByClass.get(student.classId) !== section) return false;
      return (
        !query ||
        student.name.toLowerCase().includes(query) ||
        student.rollNo.toLowerCase().includes(query)
      );
    });

    return HttpResponse.json(matches);
  }),
];
