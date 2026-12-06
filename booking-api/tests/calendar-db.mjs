import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

export function calendarDatabase(dates = []) {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  for (const date of dates) sql.prepare('INSERT INTO tour_blocks (date) VALUES (?)').run(date);
  const statement = query => ({
    query, values: [],
    bind(...values) { return { ...statement(query), values, ...reads(query, values) }; },
    ...reads(query, [])
  });
  const reads = (query, values) => ({
    async all() { return { results: sql.prepare(query).all(...values) }; },
    async first() { return sql.prepare(query).get(...values) || null; },
    async run() { sql.prepare(query).run(...values); return { success: true }; }
  });
  return {
    sql,
    prepare: statement,
    async batch(statements) {
      sql.exec('BEGIN');
      try {
        for (const item of statements) sql.prepare(item.query).run(...item.values);
        sql.exec('COMMIT');
      } catch (error) {
        sql.exec('ROLLBACK');
        throw error;
      }
      return statements.map(() => ({ success: true }));
    },
    withSession(constraint) {
      assert.equal(constraint, 'first-primary');
      return {
        prepare(query) {
          return {
            bind(...values) {
              return {
                async all() { return { results: sql.prepare(query).all(...values) }; },
                async first() { return sql.prepare(query).get(...values) || null; }
              };
            }
          };
        }
      };
    }
  };
}
