alter table progress_entries
  add column if not exists previous_level integer;

alter table progress_entries
  add constraint progress_previous_level_range
  check (previous_level is null or previous_level between 1 and 5);
