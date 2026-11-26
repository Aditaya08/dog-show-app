import { PaymentStatus, RegistrationStatus } from '@prisma/client';
import type { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getOperationsSummary = async (req: Request<{ showId: string }>, res: Response) => {
  const { showId } = req.params;

  try {
    const summary = await prisma.$transaction(async (tx) => {
      const showRecord = await tx.show.findUnique({
        where: { id: showId },
        select: {
          id: true,
          showName: true,
          showDate: true,
          showType: true,
          status: true,
          _count: { select: { rings: true, awards: true } },
        },
      });
      if (!showRecord) return null;

      const registrationGroups = await tx.registration.groupBy({
        by: ['status', 'paymentStatus'],
        where: { showId },
        _count: { _all: true },
      });
      const judgeAssignmentsTotal = await tx.judgeAssignment.count({ where: { showId } });

      const byStatus = Object.fromEntries<number>(Object.values(RegistrationStatus).map(status => [status, 0]));
      const byPaymentStatus = Object.fromEntries<number>(Object.values(PaymentStatus).map(status => [status, 0]));
      let total = 0;

      for (const { status, paymentStatus, _count } of registrationGroups) {
        byStatus[status] += _count._all;
        byPaymentStatus[paymentStatus] += _count._all;
        total += _count._all;
      }

      const { _count, ...show } = showRecord;
      return {
        show,
        registrations: { total, byStatus, byPaymentStatus },
        ringsTotal: _count.rings,
        judgeAssignmentsTotal,
        recordedAwardsTotal: _count.awards,
      };
    }, { isolationLevel: 'RepeatableRead' });

    if (!summary) {
      return res.status(404).json({ error: 'Show not found' });
    }
    return res.json(summary);
  } catch (error) {
    console.error('Get operations summary error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
