import { sql, withTransaction } from "./db";
import type { IdentityStage } from "../../cursor/identity";

export type Skill = {
  id: string;
  name: string;
  category: string;
  current_level: number;
  target_level: number;
  goal_note: string;
  target_date: string | null;
  created_at: string;
  updated_at: string;
  progress_count: number;
  last_practiced: string | null;
};

export type ProgressEntry = {
  id: string;
  skill_id: string;
  level: number;
  previous_level: number | null;
  note: string;
  practiced_on: string;
  created_at: string;
};

type Owner = { sub: string; stage: IdentityStage };

const SKILL_SELECT = `
  select
    s.id,
    s.name,
    s.category,
    s.current_level,
    s.target_level,
    s.goal_note,
    s.target_date::text as target_date,
    s.created_at::text as created_at,
    s.updated_at::text as updated_at,
    (select count(*)::int from progress_entries p where p.skill_id = s.id) as progress_count,
    (select max(p.practiced_on)::text from progress_entries p where p.skill_id = s.id) as last_practiced
  from skills s
`;

export async function listSkills(owner: Owner): Promise<Skill[]> {
  return sql<Skill>(
    `${SKILL_SELECT}
     where s.owner_sub = $1 and s.stage = $2
     order by s.updated_at desc`,
    [owner.sub, owner.stage],
  );
}

export async function getSkill(owner: Owner, id: string): Promise<Skill | null> {
  const rows = await sql<Skill>(
    `${SKILL_SELECT}
     where s.id = $1 and s.owner_sub = $2 and s.stage = $3`,
    [id, owner.sub, owner.stage],
  );
  return rows[0] ?? null;
}

export async function listProgress(owner: Owner, skillId: string): Promise<ProgressEntry[]> {
  return sql<ProgressEntry>(
    `select id, skill_id, level, previous_level, note, practiced_on::text as practiced_on, created_at::text as created_at
     from progress_entries
     where skill_id = $1 and owner_sub = $2 and stage = $3
     order by practiced_on desc, created_at desc`,
    [skillId, owner.sub, owner.stage],
  );
}

export async function countSkills(owner: Owner): Promise<number> {
  const rows = await sql<{ count: number }>(
    "select count(*)::int as count from skills where owner_sub = $1 and stage = $2",
    [owner.sub, owner.stage],
  );
  return rows[0]?.count ?? 0;
}

export async function createSkill(
  owner: Owner,
  input: {
    name: string;
    category: string;
    currentLevel: number;
    targetLevel: number;
    goalNote: string;
    targetDate: string | null;
  },
): Promise<Skill> {
  const id = crypto.randomUUID();
  await sql(
    `insert into skills (
      id, owner_sub, stage, name, category, current_level, target_level, goal_note, target_date
    ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      owner.sub,
      owner.stage,
      input.name,
      input.category,
      input.currentLevel,
      input.targetLevel,
      input.goalNote,
      input.targetDate,
    ],
  );
  const skill = await getSkill(owner, id);
  if (!skill) throw new Error("created skill missing");
  return skill;
}

export async function updateSkill(
  owner: Owner,
  id: string,
  input: {
    name: string;
    category: string;
    currentLevel: number;
    targetLevel: number;
    goalNote: string;
    targetDate: string | null;
  },
): Promise<Skill | null> {
  const rows = await sql<{ id: string }>(
    `update skills
     set name = $4,
         category = $5,
         current_level = $6,
         target_level = $7,
         goal_note = $8,
         target_date = $9,
         updated_at = now()
     where id = $1 and owner_sub = $2 and stage = $3
     returning id`,
    [
      id,
      owner.sub,
      owner.stage,
      input.name,
      input.category,
      input.currentLevel,
      input.targetLevel,
      input.goalNote,
      input.targetDate,
    ],
  );
  if (!rows[0]) return null;
  return getSkill(owner, id);
}

export async function deleteSkill(owner: Owner, id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    "delete from skills where id = $1 and owner_sub = $2 and stage = $3 returning id",
    [id, owner.sub, owner.stage],
  );
  return rows.length > 0;
}

export async function addProgress(
  owner: Owner,
  skillId: string,
  input: { level: number; note: string; practicedOn: string },
): Promise<{ skill: Skill; entry: ProgressEntry } | null> {
  return withTransaction(async (query) => {
    const skillRows = await query<{ id: string; current_level: number }>(
      "select id, current_level from skills where id = $1 and owner_sub = $2 and stage = $3",
      [skillId, owner.sub, owner.stage],
    );
    if (!skillRows[0]) return null;

    const countRows = await query<{ count: number }>(
      "select count(*)::int as count from progress_entries where skill_id = $1",
      [skillId],
    );
    if ((countRows[0]?.count ?? 0) >= 200) {
      throw new Error("progress_limit");
    }

    const entryId = crypto.randomUUID();
    await query(
      `insert into progress_entries (id, skill_id, owner_sub, stage, level, previous_level, note, practiced_on)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        entryId,
        skillId,
        owner.sub,
        owner.stage,
        input.level,
        skillRows[0].current_level,
        input.note,
        input.practicedOn,
      ],
    );
    await query(
      `update skills
       set current_level = $4, updated_at = now()
       where id = $1 and owner_sub = $2 and stage = $3`,
      [skillId, owner.sub, owner.stage, input.level],
    );

    const skills = await query<Skill>(
      `${SKILL_SELECT} where s.id = $1 and s.owner_sub = $2 and s.stage = $3`,
      [skillId, owner.sub, owner.stage],
    );
    const entries = await query<ProgressEntry>(
      `select id, skill_id, level, previous_level, note, practiced_on::text as practiced_on, created_at::text as created_at
       from progress_entries where id = $1`,
      [entryId],
    );
    if (!skills[0] || !entries[0]) throw new Error("progress write missing");
    return { skill: skills[0], entry: entries[0] };
  });
}

export async function deleteProgress(
  owner: Owner,
  skillId: string,
  entryId: string,
): Promise<boolean> {
  return withTransaction(async (query) => {
    const latest = await query<{ id: string; previous_level: number | null }>(
      `select id, previous_level
       from progress_entries
       where skill_id = $1 and owner_sub = $2 and stage = $3
       order by practiced_on desc, created_at desc
       limit 1`,
      [skillId, owner.sub, owner.stage],
    );
    const rows = await query<{ id: string }>(
      `delete from progress_entries
       where id = $1 and skill_id = $2 and owner_sub = $3 and stage = $4
       returning id`,
      [entryId, skillId, owner.sub, owner.stage],
    );
    if (!rows[0]) return false;

    if (latest[0]?.id === entryId && latest[0].previous_level != null) {
      await query(
        `update skills
         set current_level = $4, updated_at = now()
         where id = $1 and owner_sub = $2 and stage = $3`,
        [skillId, owner.sub, owner.stage, latest[0].previous_level],
      );
    }
    return true;
  });
}
