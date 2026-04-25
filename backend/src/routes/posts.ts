import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { getPool } from '../db';
import { requireAuth, AuthedRequest } from '../auth';

const router = Router();

const OPS = ['+', '-', '*', '/'] as const;
type Op = (typeof OPS)[number];

function compute(left: number, op: Op, right: number): number {
  switch (op) {
    case '+': return left + right;
    case '-': return left - right;
    case '*': return left * right;
    case '/': return left / right;
  }
}

function asyncHandler<T extends Request>(
  fn: (req: T, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: T, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

const startSchema = z.object({
  operand: z.number().finite(),
});

const opSchema = z.object({
  operation: z.enum(OPS),
  operand: z.number().finite(),
});

interface NodeRow {
  id: number;
  parent_id: number | null;
  user_id: number;
  username: string;
  operation: Op | null;
  operand: number;
  value: number;
  created_at: Date | string;
}

function toIso(v: Date | string): string {
  return v instanceof Date ? v.toISOString() : String(v);
}

router.get(
  '/',
  asyncHandler(async (_req: Request, res: Response) => {
    const pool = getPool();
    const result = await pool.query<NodeRow>(
      `SELECT n.id, n.parent_id, n.user_id, u.username, n.operation, n.operand, n.value, n.created_at
       FROM nodes n
       JOIN users u ON u.id = n.user_id
       ORDER BY n.created_at ASC, n.id ASC`,
    );

    return res.json({
      nodes: result.rows.map((r) => ({
        id: r.id,
        parentId: r.parent_id,
        userId: r.user_id,
        username: r.username,
        operation: r.operation,
        operand: Number(r.operand),
        value: Number(r.value),
        createdAt: toIso(r.created_at),
      })),
    });
  }),
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const parsed = startSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'operand must be a finite number' });
    }
    const { operand } = parsed.data;
    const pool = getPool();

    const result = await pool.query<{ id: number }>(
      `INSERT INTO nodes (parent_id, user_id, operation, operand, value)
       VALUES (NULL, $1, NULL, $2, $3)
       RETURNING id`,
      [req.user!.id, operand, operand],
    );

    return res.status(201).json({ id: result.rows[0].id });
  }),
);

router.post(
  '/:id/operations',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const parentId = Number(req.params.id);
    if (!Number.isInteger(parentId) || parentId <= 0) {
      return res.status(400).json({ error: 'Invalid parent id' });
    }

    const parsed = opSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid operation or operand' });
    }
    const { operation, operand } = parsed.data;

    if (operation === '/' && operand === 0) {
      return res.status(400).json({ error: 'Division by zero' });
    }

    const pool = getPool();
    const parentResult = await pool.query<{ value: number }>(
      'SELECT value FROM nodes WHERE id = $1',
      [parentId],
    );
    const parent = parentResult.rows[0];
    if (!parent) {
      return res.status(404).json({ error: 'Parent node not found' });
    }

    const value = compute(Number(parent.value), operation, operand);
    if (!Number.isFinite(value)) {
      return res.status(400).json({ error: 'Result is not a finite number' });
    }

    const inserted = await pool.query<{ id: number }>(
      `INSERT INTO nodes (parent_id, user_id, operation, operand, value)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [parentId, req.user!.id, operation, operand, value],
    );

    return res.status(201).json({ id: inserted.rows[0].id, value });
  }),
);

export default router;
