import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

export function calendarDatabase(dates = []) {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  for (const date of dates) sql.prepare('INSERT INTO tour_blocks (date) VALUES (?)').run(date);
  return {
    sql,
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
