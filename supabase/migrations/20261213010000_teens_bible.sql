-- Teens (13 to 17), optional first names, and the Bible Explorer mode.
alter table public.children drop constraint if exists children_age_check;
alter table public.children add constraint children_age_check check (age between 3 and 17);

alter table public.children drop constraint if exists children_name_check;
alter table public.children add constraint children_name_check check (char_length(name) between 0 and 40);
alter table public.children alter column name set default '';

alter table public.sessions drop constraint if exists sessions_mode_check;
alter table public.sessions add constraint sessions_mode_check
  check (mode in ('adventure', 'pray', 'ask', 'grow', 'bedtime', 'explore'));
