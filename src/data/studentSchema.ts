import { z } from 'zod';
import classes from '../mocks/data/classes.json';

export const studentSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(100),
  rollNo: z.string().trim().min(1, 'Enter a roll number').max(32),
  classId: z.string().refine((id) => classes.some((room) => room.id === id), 'Choose a class'),
});
