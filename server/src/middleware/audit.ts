import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';

export const auditLog = (
  action: string,
  entityType?: string,
  entityId?: string
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);
    
    res.json = function (body: any) {
      // Log after response
      if (req.user) {
        pool.query(
          'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details) VALUES ($1, $2, $3, $4, $5)',
          [
            req.user.userId,
            action,
            entityType || req.path.split('/')[2],
            entityId || req.params.id,
            JSON.stringify({
              method: req.method,
              path: req.path,
              body: req.body,
              query: req.query,
            }),
          ]
        ).catch(console.error);
      }
      return originalJson(body);
    };

    next();
  };
};






