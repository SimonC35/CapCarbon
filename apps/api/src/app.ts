import express from 'express';
import cors from 'cors';
import { env } from './shared/config/env.js';
import { requestLogger } from './shared/middleware/request-logger.js';
import { errorHandler } from './shared/errors/error-handler.js';
import { validateBody } from './shared/middleware/validate.js';
import { requireAuth } from './shared/middleware/auth.middleware.js';
import { createSiteSchema, updateSiteSchema } from './modules/site/site.schema.js';
import { loginSchema, registerSchema } from './modules/auth/auth.schema.js';
import * as siteController from './modules/site/site.controller.js';
import * as authController from './modules/auth/auth.controller.js';
import * as dashboardController from './modules/dashboard/dashboard.controller.js';
import * as comparisonController from './modules/comparison/comparison.controller.js';
import * as impactZonesController from './modules/impact-zones/impact-zones.controller.js';
import * as reportingController from './modules/reporting/reporting.controller.js';
import type { HealthDto, ApiSuccessResponse } from '@carbonsite/types';

export function createApp(): express.Application {
  const app = express();

  // ── Core middleware ────────────────────────────────────────────────────────
  app.use(cors({ origin: env.corsOrigins, credentials: true }));
  app.use(express.json());
  app.use(requestLogger);

  // ── Health ─────────────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    const body: ApiSuccessResponse<HealthDto> = {
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '3.0.0',
      },
    };
    res.json(body);
  });

  // ── Auth (public) ──────────────────────────────────────────────────────────
  app.post('/auth/register', validateBody(registerSchema), authController.handleRegister);
  app.post('/auth/login', validateBody(loginSchema), authController.handleLogin);
  app.get('/auth/me', requireAuth, authController.handleGetMe);

  // ── Dashboard (protected) ──────────────────────────────────────────────────
  app.get('/dashboard/summary', requireAuth, dashboardController.handleGetSummary);

  // ── Sites (protected) ──────────────────────────────────────────────────────
  app.post('/sites', requireAuth, validateBody(createSiteSchema), siteController.handleCreateSite);
  app.get('/sites', requireAuth, siteController.handleListSites);
  app.get('/sites/:id', requireAuth, siteController.handleGetSite);
  app.put('/sites/:id', requireAuth, validateBody(updateSiteSchema), siteController.handleUpdateSite);
  app.delete('/sites/:id', requireAuth, siteController.handleDeleteSite);

  // ── Calculations (protected) ───────────────────────────────────────────────
  app.post('/sites/:id/calculate', requireAuth, siteController.handleRecalculate);

  // ── Palier 3: Impact zones (protected) ────────────────────────────────────
  app.get('/sites/:id/impact-zones', requireAuth, impactZonesController.handleGetImpactZones);

  // ── Palier 3: PDF Report (protected) ──────────────────────────────────────
  app.get('/sites/:id/report.pdf', requireAuth, reportingController.handleGetSiteReportPdf);

  // ── Palier 3: Comparison (protected) ──────────────────────────────────────
  app.post('/comparison/sites', requireAuth, comparisonController.handleCompareSites);

  // ── 404 catch-all ─────────────────────────────────────────────────────────
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Route not found.' },
    });
  });

  // ── Global error handler (must be last) ───────────────────────────────────
  app.use(errorHandler);

  return app;
}
