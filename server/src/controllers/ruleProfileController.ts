import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ruleProfileTemplates } from '../config/ruleProfileTemplates';
import { evaluateRulePreview, parseRulePreviewFacts } from '../domain/rulePreview';

type ShowParams = { showId: string };
type PreviewParams = ShowParams & { version: string };

const draftFields = new Set(['authority', 'scheduleTitle', 'scheduleReference', 'notes', 'templateId']);

function nonBlankText(value: unknown) {
  return typeof value === 'string' && !value.includes('\0') ? value.trim() || undefined : undefined;
}

export const getRuleProfileTemplates = (_req: Request, res: Response) => {
  res.json(ruleProfileTemplates);
};

export const getRuleProfiles = async (req: Request<ShowParams>, res: Response) => {
  try {
    const show = await prisma.show.findUnique({
      where: { id: req.params.showId },
      select: { ruleProfiles: { orderBy: { version: 'desc' } } },
    });
    if (!show) {
      return res.status(404).json({ error: 'Show not found' });
    }
    res.json(show.ruleProfiles);
  } catch (error) {
    console.error('Get rule profiles error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createRuleProfile = async (req: Request<ShowParams, unknown, unknown>, res: Response) => {
  const createdById = req.user?.userId;
  if (!createdById) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(field => !draftFields.has(field))) {
    return res.status(400).json({ error: 'Invalid rule profile draft fields' });
  }

  const input = body as Record<string, unknown>;
  const template = ruleProfileTemplates.find(candidate => candidate.id === input.templateId);
  if (input.templateId !== undefined && !template) {
    return res.status(400).json({ error: 'Unknown rule profile template' });
  }
  if (template && ['authority', 'scheduleTitle', 'scheduleReference'].some(field => field in input)) {
    return res.status(400).json({ error: 'Template source fields cannot be overridden' });
  }
  const scheduleTitle = template?.scheduleTitle ?? nonBlankText(input.scheduleTitle);
  const scheduleReference = template?.scheduleReference ?? nonBlankText(input.scheduleReference);
  if (!scheduleTitle || !scheduleReference) {
    return res.status(400).json({ error: 'Official schedule title and reference are required' });
  }

  const authority = template?.authority ?? nonBlankText(input.authority);
  if (input.authority !== undefined && !authority) {
    return res.status(400).json({ error: 'Authority must be non-blank text' });
  }

  const notes = input.notes;
  if (notes != null && (typeof notes !== 'string' || notes.includes('\0'))) {
    return res.status(400).json({ error: 'Notes must be text or null' });
  }

  try {
    const { showId } = req.params;
    const draft = await prisma.$transaction(async tx => {
      // Registration locks this same show row. Read the date and allocate the version while holding it.
      const [show] = await tx.$queryRaw<{ showDate: Date }[]>`
        SELECT "showDate" FROM "shows" WHERE "id" = ${showId} FOR UPDATE
      `;
      if (!show) return null;

      const latest = await tx.ruleProfile.findFirst({
        where: { showId },
        orderBy: { version: 'desc' },
        select: { version: true },
      });

      return tx.ruleProfile.create({
        data: {
          showId,
          version: (latest?.version ?? 0) + 1,
          authority,
          scheduleTitle,
          scheduleReference,
          definition: template ? { ...template.definition, templateId: template.id } : undefined,
          notes: notes?.trim() || null,
          showDateSnapshot: show.showDate,
          createdById,
        },
      });
    }, { isolationLevel: 'ReadCommitted' });

    if (!draft) {
      return res.status(404).json({ error: 'Show not found' });
    }
    res.status(201).json(draft);
  } catch (error) {
    console.error('Create rule profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const previewRuleProfile = async (req: Request<PreviewParams, unknown, unknown>, res: Response) => {
  const { showId, version: rawVersion } = req.params;
  const version = Number(rawVersion);
  if (!/^[1-9]\d*$/.test(rawVersion) || !Number.isSafeInteger(version) || version > 2_147_483_647) {
    return res.status(400).json({ error: 'Invalid rule profile version' });
  }
  const facts = parseRulePreviewFacts(req.body);
  if (!facts) {
    return res.status(400).json({ error: 'Invalid rule preview facts' });
  }

  try {
    const snapshot = await prisma.ruleProfile.findUnique({
      where: { showId_version: { showId, version } },
      select: {
        id: true,
        showId: true,
        version: true,
        authority: true,
        scheduleTitle: true,
        scheduleReference: true,
        showDateSnapshot: true,
        definition: true,
      },
    });
    if (!snapshot) {
      return res.status(404).json({ error: 'Rule profile version not found for this show' });
    }
    const { definition, ...profile } = snapshot;
    res.json({ profile, enforcing: false, preview: evaluateRulePreview(definition, facts) });
  } catch (error) {
    console.error('Preview rule profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
