import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { Student } from '@/types/attendance';

const colors = ['var(--avatar-1)', 'var(--avatar-2)', 'var(--avatar-3)', 'var(--avatar-4)'];
const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' });

function getInitials(name: string) {
  const words = name.match(/\S+/g);
  if (!words) return '?';

  return words
    .filter((_, index) => index === 0 || index === words.length - 1)
    .map((word) => graphemes.segment(word).containing(0)?.segment)
    .join('')
    .toUpperCase();
}

function avatarColor(id: string) {
  let index = 0;
  for (const char of id) {
    index = (index * 31 + char.charCodeAt(0)) % colors.length;
  }
  return colors[index];
}

interface StudentAvatarProps {
  student: Pick<Student, 'id' | 'name'>;
  className?: string;
}

/** Decorative because the student's full name appears beside the avatar. */
export function StudentAvatar({ student, className }: StudentAvatarProps) {
  const color = avatarColor(student.id);
  return (
    <Avatar aria-hidden="true" className={cn('size-9', className)}>
      <AvatarFallback
        className="text-sm font-medium"
        style={{ color: `rgb(${color})`, backgroundColor: `rgb(${color} / 0.12)` }}
      >
        {getInitials(student.name)}
      </AvatarFallback>
    </Avatar>
  );
}
