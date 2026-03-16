import express from 'express';
import cors from 'cors';
import { env } from './shared/config/env.js';
import { requestLogger } from './shared/middleware/request-logger.js';
import { errorHandler } from './shared/errors/error-handler.js';
import { validateBody } from './shared/middleware/validate.js';
import { createSiteSchema, updateSiteSchema } from './modules/site/site.schema.js';
import * as siteController from './modules/site/site.controller.js';
import type { HealthDto, ApiSuccessResponse } from '@carbonsite/types';

export function createApp(): express.Application {
  const app = express();

  // ── Core middleware ────────────────────────────────────────────────────────
  app.use(cors({ origin: env.corsOrigins, credentials: false }));
  app.use(express.json());
  app.use(requestLogger);

  // ── Health ─────────────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    const body: ApiSuccessResponse<HealthDto> = {
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    };
    res.json(body);
  });

  // ── Sites ──────────────────────────────────────────────────────────────────
  app.post('/sites', validateBody(createSiteSchema), siteController.handleCreateSite);
  app.get('/sites', siteController.handleListSites);
  app.get('/sites/:id', siteController.handleGetSite);
  app.put('/sites/:id', validateBody(updateSiteSchema), siteController.handleUpdateSite);
  app.delete('/sites/:id', siteController.handleDeleteSite);

  // ── Calculations ───────────────────────────────────────────────────────────
  app.post('/sites/:id/calculate', siteController.handleRecalculate);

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
