create table if not exists skills (
  id uuid primary key,
  owner_sub text not null,
  stage text not null,
  name text not null,
  category text not null default '',
  current_level integer not null,
  target_level integer not null,
  goal_note text not null default '',
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint skills_current_level_range check (current_level between 1 and 5),
  constraint skills_target_level_range check (target_level between 1 and 5),
  constraint skills_stage_check check (stage in ('production', 'preview'))
);

create index if not exists skills_owner_stage_idx
  on skills (owner_sub, stage, updated_at desc);

create table if not exists progress_entries (
  id uuid primary key,
  skill_id uuid not null references skills (id) on delete cascade,
  owner_sub text not null,
  stage text not null,
  level integer not null,
  note text not null,
  practiced_on date not null,
  created_at timestamptz not null default now(),
  constraint progress_level_range check (level between 1 and 5),
  constraint progress_stage_check check (stage in ('production', 'preview'))
);

create index if not exists progress_skill_idx
  on progress_entries (skill_id, practiced_on desc, created_at desc);
