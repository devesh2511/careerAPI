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
export async function reportData(instituteId, studentId) {
  const student = await reports.findLinkedStudent(instituteId, studentId);
  if (!student) throw ApiError.notFound('student');
  const row = await quiz.findLatest(studentId);
  if (!row) throw ApiError.notFound('report');
  const { careers } = await listCareers();
  return { student, run: new QuizResultDTO(row), careers };
}

// GET /admin/institution-reports/:id/students/:studentId/pdf: the student's
// report, named Crackeer-Career-Report-<username>-<IST date>.pdf.
export async function pdf(instituteId, studentId, now = new Date()) {
  const data = await reportData(instituteId, studentId);
  const buffer = await renderReportPdf(data);
  return { filename: pdfFilename(data.student.username, reportDate(now)), buffer };
}
