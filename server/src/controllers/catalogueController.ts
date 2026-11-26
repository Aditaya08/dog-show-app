import { Request, Response } from 'express';
import prisma from '../utils/prisma';

const headers = [
  'Catalogue status', 'Show name', 'Show date', 'Venue', 'Exhibit number',
  'Dog name', 'Breed', 'Breed group', 'Age class', 'Gender', 'Owner name', 'Entry status',
];

function csvRow(values: readonly (string | number)[]) {
  return values.map(value => {
    const text = String(value);
    // Spreadsheet programs can ignore leading whitespace and control characters.
    const safeText = typeof value === 'string' && /^[\s\p{Cc}\p{Cf}]*[=+\-@\t\r\n＝＋－＠]/u.test(text)
      ? "'" + text
      : text;
    return '"' + safeText.replace(/"/g, '""') + '"';
  }).join(',');
}

export const exportCatalogue = async (req: Request<{ showId: string }>, res: Response) => {
  try {
    const show = await prisma.show.findUnique({
      where: { id: req.params.showId },
      select: {
        showName: true,
        showDate: true,
        venue: true,
        registrations: {
          // Exhibit numbers are unique within a show.
          orderBy: { exhibitNumber: 'asc' },
          select: {
            exhibitNumber: true,
            breed: { select: { name: true } },
            breedGroup: true,
            ageClass: true,
            status: true,
            dog: { select: { dogName: true, gender: true, ownerName: true } },
          },
        },
      },
    });
    if (!show) {
      return res.status(404).json({ error: 'Show not found' });
    }

    const showDate = show.showDate.toISOString().slice(0, 10);
    const rows = [csvRow(headers)];
    for (const entry of show.registrations) {
      rows.push(csvRow([
        'Draft', show.showName, showDate, show.venue, entry.exhibitNumber,
        entry.dog.dogName, entry.breed.name, entry.breedGroup, entry.ageClass,
        entry.dog.gender, entry.dog.ownerName, entry.status,
      ]));
    }

    res.set('Cache-Control', 'private, no-store');
    res.attachment('draft-catalogue.csv').type('text/csv').send(rows.join('\r\n') + '\r\n');
  } catch (error) {
    console.error('Export catalogue error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
