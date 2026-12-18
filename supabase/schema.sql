-- TutorHub database: run this whole file once in the Supabase SQL editor.

-- ============ Tables ============

-- Tutoring sessions: everyone may read them, nobody may change them from the app
create table sessions (
  id          bigint generated always as identity primary key,
  subject     text not null,
  tutor       text not null,
  category    text not null,      -- 'Programming' | 'Math' | 'Science' | 'Languages' | 'Business'
  description text not null,
  day         text not null,      -- 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'
  start_time  text not null,      -- 24-hour 'HH:MM', for example '15:00'
  end_time    text not null,
  room        text not null,
  lat         double precision not null,
  lng         double precision not null,
  seats       int  not null,
  color       text not null
);
alter table sessions enable row level security;
create policy "Anyone can read sessions" on sessions for select to anon, authenticated using (true);

-- Bookings: one row for each session a student booked
create table bookings (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id),
  session_id  bigint not null references sessions(id),
  student_id  text not null,
  topic       text not null,
  checked_in  boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (user_id, session_id)
);
alter table bookings enable row level security;

-- ============ Bookings policies (F17) ============
-- A signed-in user can only see and change rows where user_id = auth.uid().
-- The app never filters by user: these policies do it in the database.

create policy "Users read their own bookings"
  on bookings for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users insert their own bookings"
  on bookings for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update their own bookings"
  on bookings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own bookings"
  on bookings for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ============ Table access for the Data API ============
-- RLS above decides which rows; these grants let the API roles use the tables at all.
grant select on sessions to anon, authenticated;
grant select, insert, update, delete on bookings to authenticated;

-- ============ Starter data ============
-- TODO before the demo: change lat/lng to real places on your campus (or near home)
-- so that the 200 m check-in can be tested.
insert into sessions
  (subject, tutor, category, day, start_time, end_time, room, lat, lng, seats, color, description)
values
  ('Data Structures', 'Ana Cruz, BSIT 4', 'Programming', 'Mon', '15:00', '16:30', 'ICT Building, Lab 2', 8.4542, 124.6319, 5, '#2563EB',
   'Linked lists, stacks, queues, and trees, with worked exercises.'),
  ('Calculus 1', 'Miguel Santos, BSCE 3', 'Math', 'Mon', '15:30', '17:00', 'Science Hall, Room 201', 8.4549, 124.6325, 8, '#7C3AED',
   'Limits, derivatives, and practice for the long exam.'),
  ('Web Development', 'Lea Ramos, BSIT 3', 'Programming', 'Tue', '13:00', '14:30', 'ICT Building, Lab 1', 8.4542, 124.6319, 6, '#0891B2',
   'HTML, CSS, and JavaScript basics for your first website.'),
  ('General Physics', 'Carlo Reyes, BSEE 4', 'Science', 'Wed', '10:00', '11:30', 'Science Hall, Room 105', 8.4549, 124.6325, 4, '#16A34A',
   'Kinematics and forces, one problem set at a time.'),
  ('Technical Writing', 'Bea Lim, BSEd 4', 'Languages', 'Thu', '16:00', '17:00', 'Library, Study Hall B', 8.4536, 124.6312, 10, '#EA580C',
   'Reports, citations, and clear sentences for capstone papers.'),
  ('Accounting Basics', 'Paolo Tan, BSBA 3', 'Business', 'Fri', '09:00', '10:30', 'Business Hall, Room 3', 8.4531, 124.6330, 6, '#CA8A04',
   'Debits, credits, and the accounting cycle with sample entries.'),
  ('Discrete Math', 'Nina Flores, BSCS 4', 'Math', 'Fri', '14:00', '15:30', 'Science Hall, Room 201', 8.4549, 124.6325, 5, '#DB2777',
   'Logic, sets, and proofs with step-by-step solutions.'),
  ('Database Systems', 'Ivan Garcia, BSIT 4', 'Programming', 'Sat', '08:00', '10:00', 'ICT Building, Lab 3', 8.4542, 124.6319, 7, '#DC2626',
   'ER diagrams, normalization, and SQL queries for your project.');

-- Tell the Data API to see the new tables right away.
notify pgrst, 'reload schema';
