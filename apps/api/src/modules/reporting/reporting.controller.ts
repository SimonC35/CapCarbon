import type { Request, Response, NextFunction } from 'express';
import { assembleSiteReport } from './reporting.service.js';
import { generateSiteReportPdf } from './pdf.service.js';
import { AppError } from '../../shared/errors/AppError.js';

function requireUser(req: Request): { id: string; name: string } {
  if (!req.user) throw AppError.unauthorized();
  return { id: req.user.id, name: req.user.name };
}

export async function handleGetSiteReportPdf(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id: userId, name: userName } = requireUser(req);
    const { id } = req.params as { id: string };

    const reportData = await assembleSiteReport(id, userId, userName);

    const filename = `rapport-carbone-${reportData.site.name
      .replace(/[^a-z0-9]/gi, '-')
      .toLowerCase()}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    await generateSiteReportPdf(reportData, res);
  } catch (err) {
    next(err);
  }
}
