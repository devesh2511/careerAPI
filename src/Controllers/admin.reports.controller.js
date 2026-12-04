// Institution reports (docs/openapi.yaml → Admin · Institution reports), at
// /admin/institution-reports.
import { Router } from 'express';
import { intId, searchPattern } from '../DTO/admin.requests.js';
import * as reports from '../Services/admin.report.service.js';

export const adminReportsController = Router();

adminReportsController.get('/', async (req, res) => {
  res.json(await reports.summary({ pattern: searchPattern(req.query) }));
});

adminReportsController.get('/:id', async (req, res) => {
  res.json(await reports.roster(intId(req.params.id, 'institute')));
});

// One student's report PDF; the admin page zips these.
adminReportsController.get('/:id/students/:studentId/pdf', async (req, res) => {
  const { filename, buffer } = await reports.pdf(
    intId(req.params.id, 'institute'), intId(req.params.studentId, 'student'));
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Cache-Control': 'no-store',
  });
  res.send(buffer);
});
