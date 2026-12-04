// Institution reports: who gets a PDF and who is listed as missing, and the
// data one student's PDF is drawn from.
import * as institutes from '../Database/institute.repository.js';
import * as reports from '../Database/report.repository.js';
import * as quiz from '../Database/quiz.repository.js';
import { ApiError } from '../DTO/ApiError.js';
import { QuizResultDTO } from '../DTO/QuizResultDTO.js';
import { listCareers } from './career.service.js';
import { reportDate, zipFilename, splitRoster, pdfFilename } from './report.roster.js';
import { renderReportPdf } from './report.renderer.js';

// GET /admin/institution-reports. pattern: ILIKE pattern ('' for all).
export async function summary({ pattern }) {
  return { institutes: await reports.summaryForAdmin({ pattern }) };
}

// GET /admin/institution-reports/:id.
export async function roster(instituteId, now = new Date()) {
  const institute = await institutes.findRefById(instituteId);
  if (!institute) throw ApiError.notFound('institute');
  const date = reportDate(now);
  const { students, missing } = splitRoster(await reports.rosterRows(instituteId), date);
  return {
    institute: { id: instituteId, name: institute.name, institute_code: institute.institute_code },
    date,
    zip_filename: zipFilename(institute.institute_code, date),
    students,
    missing,
  };
}

// What the PDF is drawn from: the student's newest run and the career catalogue.
async function dataFor(student) {
  if (!student) throw ApiError.notFound('student');
  const row = await quiz.findLatest(student.id);
  if (!row) throw ApiError.notFound('report');
  const { careers } = await listCareers();
  return { student, run: new QuizResultDTO(row), careers };
}

// Named Crackeer-Career-Report-<username>-<IST date>.pdf.
async function render(data, now) {
  const buffer = await renderReportPdf(data);
  return { filename: pdfFilename(data.student.username, reportDate(now)), buffer };
}

// The student must be on this institute's list.
export async function reportData(instituteId, studentId) {
  return dataFor(await reports.findLinkedStudent(instituteId, studentId));
}

// Any non-deleted student, on an institute's list or not (the student's
// admin page).
export async function studentReportData(studentId) {
  return dataFor(await reports.findStudent(studentId));
}

// GET /admin/institution-reports/:id/students/:studentId/pdf.
export async function pdf(instituteId, studentId, now = new Date()) {
  return render(await reportData(instituteId, studentId), now);
}

// GET /admin/students/:id/report/pdf.
export async function studentPdf(studentId, now = new Date()) {
  return render(await studentReportData(studentId), now);
}
