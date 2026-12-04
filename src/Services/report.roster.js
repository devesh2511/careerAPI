// File names and roster rules for the institution reports zip. Pure
// functions, no database: they decide the names, the IST date, and which
// students get a PDF versus a row in the "students without a report" CSV.

// Today's date in India, as YYYY-MM-DD. 'en-CA' formats dates that way.
export function reportDate(now) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

// Same rule as cqReportTitle in careerAI: runs of characters outside
// A-Z a-z 0-9 _ - become one '-', and leading/trailing dashes are dropped.
export function safeName(s) {
  return String(s).replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
}

// An empty name is left out of the file name, like cqReportTitle does.
export function pdfFilename(username, date) {
  const n = safeName(username);
  return `Crackeer-Career-Report-${n ? `${n}-` : ''}${date}.pdf`;
}

export function zipFilename(instituteCode, date) {
  const c = safeName(instituteCode);
  return `Crackeer-Reports-${c ? `${c}-` : ''}${date}.zip`;
}

// rows: { name, phone_no, student_id|null, username|null, class|null,
// is_deleted|null, has_run } in list order. Returns the students that get a
// PDF ({ student_id, username, filename, name, phone, class }) and the
// missing ones with the reason, both in the same order. An account on two
// rows of the list counts once, from its first row. Two usernames can make
// the same file name (a.b, a..b and a_b... all sanitise alike); then every
// one of them gets -<student_id> before .pdf, so none overwrites another in
// the zip.
export function splitRoster(rows, date) {
  const students = [];
  const missing = [];
  const seen = new Set();
  for (const r of rows) {
    if (r.student_id) {
      if (seen.has(r.student_id)) continue;
      seen.add(r.student_id);
    }
    const reason = !r.student_id
      ? 'not registered'
      : r.is_deleted
        ? 'account deleted'
        : !r.has_run
          ? 'no quiz yet'
          : null;
    if (reason) {
      missing.push({
        name: r.name,
        phone: r.phone_no,
        class: r.student_id ? r.class : '',
        reason,
      });
    } else {
      students.push({
        student_id: r.student_id,
        username: r.username,
        filename: pdfFilename(r.username, date),
        name: r.name,
        phone: r.phone_no,
        class: r.class,
      });
    }
  }
  const uses = new Map();
  for (const s of students) uses.set(s.filename, (uses.get(s.filename) || 0) + 1);
  for (const s of students) {
    if (uses.get(s.filename) > 1) s.filename = s.filename.replace(/\.pdf$/, `-${s.student_id}.pdf`);
  }
  return { students, missing };
}
