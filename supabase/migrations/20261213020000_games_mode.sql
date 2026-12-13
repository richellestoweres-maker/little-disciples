-- Teacher hosted Bible Games.
alter table public.sessions drop constraint if exists sessions_mode_check;
alter table public.sessions add constraint sessions_mode_check
  check (mode in ('adventure', 'pray', 'ask', 'grow', 'bedtime', 'explore', 'games'));
