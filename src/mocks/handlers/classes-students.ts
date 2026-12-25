import { http, HttpResponse } from 'msw';
import classes from '../data/classes.json';
import students from '../data/students.json';

// Section belongs to the classroom, so look it up by the student's class ID.
const sectionByClass = new Map(classes.map(({ id, section }) => [id, section]));

export const classStudentHandlers = [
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
