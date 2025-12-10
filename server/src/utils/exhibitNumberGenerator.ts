import pool from '../config/database';

/**
 * Generate next exhibit number for a show
 * Format: SHOW{showId}-EXH-{sequential_number}
 * Example: SHOW1-EXH-001
 */
export async function generateExhibitNumber(showId: string): Promise<string> {
  // Get the show name or ID for prefix
  const showResult = await pool.query(
    'SELECT show_name FROM shows WHERE id = $1',
    [showId]
  );

  if (showResult.rows.length === 0) {
    throw new Error('Show not found');
  }

  const showName = showResult.rows[0].show_name;
  const showPrefix = showName.replace(/\s+/g, '').substring(0, 10).toUpperCase();

  // Get the highest exhibit number for this show
  const result = await pool.query(
    `SELECT exhibit_number FROM registrations 
     WHERE show_id = $1 
     ORDER BY exhibit_number DESC 
     LIMIT 1`,
    [showId]
  );

  let nextNumber = 1;

  if (result.rows.length > 0) {
    const lastExhibitNumber = result.rows[0].exhibit_number;
    // Extract number from format like SHOW1-EXH-001 or EXH-001
    const match = lastExhibitNumber.match(/-(\d+)$/);
    if (match) {
      nextNumber = parseInt(match[1]) + 1;
    }
  }

  // Format as EXH-001, EXH-002, etc.
  const paddedNumber = nextNumber.toString().padStart(3, '0');
  return `${showPrefix}-EXH-${paddedNumber}`;
}






