import { Prisma } from '@prisma/client';
import type { JudgeAssignment } from '@prisma/client';
import type { Request, Response } from 'express';
import prisma from '../utils/prisma';

type ShowRequest = Request<{ showId: string }, unknown, unknown>;
type RingRequest = Request<{ showId: string; ringId: string }, unknown, unknown>;
type AssignmentRequest = Request<{ showId: string; assignmentId: string }, unknown, unknown>;

const ringFields = ['ringNumber', 'label'];
const assignmentFields = ['ringId', 'stage', 'groupNumber', 'judgeName'];
const groupScopePrefix = 'GROUP:';
const finalScope = 'FINAL';
const ringErrors = {
  missing: 'Show not found',
  duplicate: 'Ring number already exists in this show',
};
const assignmentErrors = {
  missing: 'Ring not found in this show',
  duplicate: 'A judge is already assigned to this ring and slot',
};

function hasOnlyFields(body: unknown, fields: string[]): body is Record<string, unknown> {
  return body !== null && typeof body === 'object' && !Array.isArray(body)
    && Object.keys(body).every((field) => fields.includes(field));
}

function positiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 2_147_483_647;
}

function nonBlankText(value: unknown) {
  return typeof value === 'string' && !value.includes('\0') ? value.trim() || undefined : undefined;
}

function assignmentScope(stage: unknown, groupNumber: unknown) {
  if (stage === 'GROUP' && positiveInteger(groupNumber)) {
    return `${groupScopePrefix}${groupNumber}`;
  }
  if (stage === 'FINAL' && groupNumber == null) {
    return finalScope;
  }
  return undefined;
}

function assignmentResponse({ scope, ...assignment }: JudgeAssignment) {
  return scope === finalScope
    ? { ...assignment, stage: 'FINAL', groupNumber: null }
    : { ...assignment, stage: 'GROUP', groupNumber: Number(scope.slice(groupScopePrefix.length)) };
}

function sendDatabaseError(
  res: Response,
  error: unknown,
  messages?: { missing?: string; duplicate?: string; notFound?: string },
) {
  if (messages && error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025' && messages.notFound) {
      return res.status(404).json({ error: messages.notFound });
    }
    if (error.code === 'P2003' && messages.missing) {
      return res.status(404).json({ error: messages.missing });
    }
    if (error.code === 'P2002' && messages.duplicate) {
      return res.status(409).json({ error: messages.duplicate });
    }
  }
  console.error('Show operations error:', error);
  return res.status(500).json({ error: 'Internal server error' });
}

export const getShowRings = async (req: ShowRequest, res: Response) => {
  try {
    const show = await prisma.show.findUnique({
      where: { id: req.params.showId },
      select: { rings: { orderBy: { ringNumber: 'asc' } } },
    });
    if (!show) {
      return res.status(404).json({ error: 'Show not found' });
    }
    return res.json(show.rings);
  } catch (error) {
    return sendDatabaseError(res, error);
  }
};

export const createShowRing = async (req: ShowRequest, res: Response) => {
  if (!hasOnlyFields(req.body, ringFields)) {
    return res.status(400).json({ error: 'Invalid ring fields' });
  }

  const { ringNumber, label } = req.body;
  if (!positiveInteger(ringNumber)) {
    return res.status(400).json({ error: 'ringNumber must be a positive integer' });
  }
  const ringLabel = nonBlankText(label);
  if (label != null && !ringLabel) {
    return res.status(400).json({ error: 'label must be non-blank text or null' });
  }

  try {
    const ring = await prisma.showRing.create({
      data: { showId: req.params.showId, ringNumber, label: ringLabel ?? null },
    });
    return res.status(201).json(ring);
  } catch (error) {
    return sendDatabaseError(res, error, ringErrors);
  }
};

export const updateShowRing = async (req: RingRequest, res: Response) => {
  if (!hasOnlyFields(req.body, ringFields) || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'Provide at least one editable ring field' });
  }

  const { ringNumber, label } = req.body;
  if (ringNumber !== undefined && !positiveInteger(ringNumber)) {
    return res.status(400).json({ error: 'ringNumber must be a positive integer' });
  }
  const ringLabel = nonBlankText(label);
  if (label != null && !ringLabel) {
    return res.status(400).json({ error: 'label must be non-blank text or null' });
  }

  const { showId, ringId } = req.params;
  try {
    const ring = await prisma.showRing.update({
      where: { showId_id: { showId, id: ringId } },
      data: { ringNumber, label: label === null ? null : ringLabel },
    });
    return res.json(ring);
  } catch (error) {
    return sendDatabaseError(res, error, { ...ringErrors, notFound: 'Ring not found in this show' });
  }
};

export const deleteShowRing = async (req: RingRequest, res: Response) => {
  const { showId, ringId } = req.params;
  try {
    const result = await prisma.$transaction(async (tx) => {
      // The assignment foreign key takes a key-share lock on this same ring.
      const [ring] = await tx.$queryRaw<{ id: string }[]>`
        SELECT "id" FROM "show_rings"
        WHERE "showId" = ${showId} AND "id" = ${ringId}
        FOR UPDATE
      `;
      if (!ring) return 'missing';

      const assignment = await tx.judgeAssignment.findFirst({
        where: { showId, ringId },
        select: { id: true },
      });
      if (assignment) return 'occupied';

      await tx.showRing.delete({ where: { showId_id: { showId, id: ringId } } });
      return 'deleted';
    }, { isolationLevel: 'ReadCommitted' });

    if (result === 'missing') {
      return res.status(404).json({ error: 'Ring not found in this show' });
    }
    if (result === 'occupied') {
      return res.status(409).json({ error: 'Remove the ring’s judge assignments before deleting it' });
    }
    return res.status(204).end();
  } catch (error) {
    return sendDatabaseError(res, error);
  }
};

export const getJudgeAssignments = async (req: ShowRequest, res: Response) => {
  try {
    const show = await prisma.show.findUnique({
      where: { id: req.params.showId },
      select: {
        rings: {
          orderBy: { ringNumber: 'asc' },
          select: { judgeAssignments: { orderBy: { scope: 'asc' } } },
        },
      },
    });
    if (!show) {
      return res.status(404).json({ error: 'Show not found' });
    }
    return res.json(show.rings.flatMap(({ judgeAssignments }) => judgeAssignments.map(assignmentResponse)));
  } catch (error) {
    return sendDatabaseError(res, error);
  }
};

export const createJudgeAssignment = async (req: ShowRequest, res: Response) => {
  if (!hasOnlyFields(req.body, assignmentFields)) {
    return res.status(400).json({ error: 'Invalid judge assignment fields' });
  }

  const { stage, groupNumber } = req.body;
  const ringId = nonBlankText(req.body.ringId);
  const judgeName = nonBlankText(req.body.judgeName);
  if (!ringId || !judgeName) {
    return res.status(400).json({ error: 'ringId and judgeName must be non-blank text' });
  }

  const scope = assignmentScope(stage, groupNumber);
  if (!scope) {
    return res.status(400).json({ error: 'GROUP requires a positive groupNumber and FINAL requires no groupNumber' });
  }

  try {
    const assignment = await prisma.judgeAssignment.create({
      data: { showId: req.params.showId, ringId, scope, judgeName },
    });
    return res.status(201).json(assignmentResponse(assignment));
  } catch (error) {
    return sendDatabaseError(res, error, assignmentErrors);
  }
};

export const updateJudgeAssignment = async (req: AssignmentRequest, res: Response) => {
  if (!hasOnlyFields(req.body, assignmentFields) || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'Provide at least one editable judge assignment field' });
  }

  const { stage, groupNumber } = req.body;
  const ringId = nonBlankText(req.body.ringId);
  const judgeName = nonBlankText(req.body.judgeName);
  if ((req.body.ringId !== undefined && !ringId) || (req.body.judgeName !== undefined && !judgeName)) {
    return res.status(400).json({ error: 'ringId and judgeName must be non-blank text' });
  }

  let scope: string | undefined;
  if (stage !== undefined || groupNumber !== undefined) {
    scope = assignmentScope(stage === undefined ? 'GROUP' : stage, groupNumber);
    if (!scope) {
      return res.status(400).json({ error: 'GROUP requires a positive groupNumber and FINAL requires no groupNumber' });
    }
  }

  const { showId, assignmentId } = req.params;
  try {
    const assignment = await prisma.judgeAssignment.update({
      where: { id: assignmentId, showId },
      data: { ringId, judgeName, scope },
    });
    return res.json(assignmentResponse(assignment));
  } catch (error) {
    return sendDatabaseError(res, error, { ...assignmentErrors, notFound: 'Judge assignment not found in this show' });
  }
};

export const deleteJudgeAssignment = async (req: AssignmentRequest, res: Response) => {
  const { showId, assignmentId } = req.params;
  try {
    await prisma.judgeAssignment.delete({ where: { id: assignmentId, showId } });
    return res.status(204).end();
  } catch (error) {
    return sendDatabaseError(res, error, { notFound: 'Judge assignment not found in this show' });
  }
};
