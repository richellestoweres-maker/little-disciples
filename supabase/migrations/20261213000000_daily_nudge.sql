-- Daily nudge: an optional reminder at a time the parent picks, such as the drive to school.
alter table public.children
  add column if not exists nudge_time text,            -- "07:30", null means off
  add column if not exists nudge_mode text not null default 'adventure'
    check (nudge_mode in ('adventure', 'pray', 'ask', 'grow', 'bedtime'));

-- Room for longer family notes (beliefs, a pet or loved one who passed away).
alter table public.children drop constraint if exists children_tradition_notes_check;
alter table public.children add constraint children_tradition_notes_check check (char_length(tradition_notes) <= 1000);
