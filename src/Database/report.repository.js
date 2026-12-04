// Queries for the institution reports download (admin panel).
import { db as defaultDb } from './db.js';

// students: rows on the list. with_report: accounts on the list that aren't
// deleted and have a run, each counted once (an account on two rows gets one
// PDF, as in report.roster splitRoster). Not deleted institutes, A–Z like institutes.listForAdmin. pattern is an
// ILIKE pattern on name, institute ID or city ('' for all).
export async function summaryForAdmin({ pattern }, db = defaultDb) {
  const { rows } = await db.query(
    `SELECT i.id, i.name, i.type, i.institute_code, i.city,
            (SELECT count(*)::int FROM "user" u WHERE u.institute_id = i.id) AS students,
            (SELECT count(DISTINCT m.id)::int FROM "user" u
               JOIN user_metadata m ON m.id = u.metadata_id AND NOT m.is_deleted
              WHERE u.institute_id = i.id
                AND EXISTS (SELECT 1 FROM career_quiz_results r WHERE r.student_id = m.id)) AS with_report
       FROM institute i
      WHERE NOT i.is_deleted
        AND ($1 = '' OR i.name ILIKE $1 OR i.institute_code ILIKE $1 OR i.city ILIKE $1)
      ORDER BY i.name, i.id`,
    [pattern]);
  return rows;
}

// Every list row of the institute with its account (null when not
// registered) and whether that account has a quiz run, in list order.
export async function rosterRows(instituteId, db = defaultDb) {
  const { rows } = await db.query(
    `SELECT u.name, u.phone_no, m.id AS student_id, m.username, m.class, m.is_deleted,
            EXISTS (SELECT 1 FROM career_quiz_results r WHERE r.student_id = m.id) AS has_run
       FROM "user" u
       LEFT JOIN user_metadata m ON m.id = u.metadata_id
      WHERE u.institute_id = $1
      ORDER BY lower(u.name), u.phone_no`,
    [instituteId]);
  return rows;
}

// The account, only if it is on this institute's list, and neither it nor
// the institute is deleted (the roster leaves deleted institutes out too).
export async function findLinkedStudent(instituteId, studentId, db = defaultDb) {
  const { rows } = await db.query(
    `SELECT m.id, m.name AS full_name, m.username
       FROM user_metadata m
      WHERE m.id = $2 AND NOT m.is_deleted
        AND EXISTS (SELECT 1 FROM "user" u
                      JOIN institute i ON i.id = u.institute_id AND NOT i.is_deleted
                     WHERE u.institute_id = $1 AND u.metadata_id = m.id)`,
    [instituteId, studentId]);
  return rows[0] || null;
}

// The account by id alone, for the report on its admin page: any institute
// or none, deactivated or not. null when there's no such id or it is deleted.
export async function findStudent(studentId, db = defaultDb) {
  const { rows } = await db.query(
    `SELECT m.id, m.name AS full_name, m.username
       FROM user_metadata m
      WHERE m.id = $1 AND NOT m.is_deleted`,
    [studentId]);
  return rows[0] || null;
}

// Whether the student has a saved quiz run, so has a report to download.
export async function hasRun(studentId, db = defaultDb) {
  const { rows } = await db.query(
    'SELECT EXISTS (SELECT 1 FROM career_quiz_results WHERE student_id = $1) AS has_run',
    [studentId]);
  return rows[0].has_run;
}
