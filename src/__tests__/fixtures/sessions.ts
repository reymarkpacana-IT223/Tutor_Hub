import type { TutorSession } from '@/types/tutoring';

const base = { description: 'Practice problems.', room: 'ICT Lab 2', lat: 8.4542, lng: 124.6319, seats: 5, color: '#2563EB' };

export const sampleSessions: TutorSession[] = [
  { ...base, id: 1, subject: 'Data Structures', tutor: 'Ana Cruz', category: 'Programming', day: 'Mon', start_time: '15:00', end_time: '16:30' },
  { ...base, id: 2, subject: 'Calculus 1', tutor: 'Miguel Santos', category: 'Math', day: 'Mon', start_time: '15:30', end_time: '17:00' },
  { ...base, id: 3, subject: 'Web Development', tutor: 'Lea Ramos', category: 'Programming', day: 'Tue', start_time: '13:00', end_time: '14:30' },
  { ...base, id: 4, subject: 'Technical Writing', tutor: 'Bea Lim', category: 'Languages', day: 'Tue', start_time: '14:30', end_time: '16:00' },
];
