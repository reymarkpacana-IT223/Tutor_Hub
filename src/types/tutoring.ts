export type Category = 'Programming' | 'Math' | 'Science' | 'Languages' | 'Business';
export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export type TutorSession = {
  id: number;
  subject: string;
  tutor: string;
  category: Category;
  description: string;
  day: Day;
  start_time: string;
  end_time: string;
  room: string;
  lat: number;
  lng: number;
  seats: number;
  color: string;
};

export type Booking = {
  id: number;
  user_id: string;
  session_id: number;
  student_id: string;
  topic: string;
  checked_in: boolean;
  created_at: string;
};

export type NewBooking = Pick<Booking, 'session_id' | 'student_id' | 'topic'>;

export const CATEGORIES: Category[] = ['Programming', 'Math', 'Science', 'Languages', 'Business'];
export const DAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
