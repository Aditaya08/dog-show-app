/**
 * Calculate age class based on date of birth and show date
 * Age Classes:
 * A: 3-6 months (Minor Puppy)
 * B: 6-9 months (Puppy)
 * C: 9-18 months (Junior)
 * D: 12-24 months (Intermediate)
 * E: 18+ months (Novice)
 * F: 6+ months (Open)
 * G: Champions only (handled separately)
 * H: 7+ years (Veteran)
 */
export function calculateAgeClass(
  dateOfBirth: Date,
  showDate: Date
): string {
  const ageInMonths = getAgeInMonths(dateOfBirth, showDate);
  const ageInYears = ageInMonths / 12;

  // Class H: 7+ years (Veteran)
  if (ageInYears >= 7) {
    return 'H';
  }

  // Class A: 3-6 months (Minor Puppy)
  if (ageInMonths >= 3 && ageInMonths < 6) {
    return 'A';
  }

  // Class B: 6-9 months (Puppy)
  if (ageInMonths >= 6 && ageInMonths < 9) {
    return 'B';
  }

  // Class C: 9-18 months (Junior)
  if (ageInMonths >= 9 && ageInMonths < 18) {
    return 'C';
  }

  // Class D: 12-24 months (Intermediate)
  if (ageInMonths >= 12 && ageInMonths < 24) {
    return 'D';
  }

  // Class E: 18+ months (Novice)
  if (ageInMonths >= 18) {
    return 'E';
  }

  // Class F: 6+ months (Open) - catch-all for 6+ months
  if (ageInMonths >= 6) {
    return 'F';
  }

  // Default to F for dogs under 3 months (shouldn't normally register)
  return 'F';
}

/**
 * Calculate age in months between two dates
 */
export function getAgeInMonths(dateOfBirth: Date, showDate: Date): number {
  const years = showDate.getFullYear() - dateOfBirth.getFullYear();
  const months = showDate.getMonth() - dateOfBirth.getMonth();
  return years * 12 + months;
}

/**
 * Calculate age in years
 */
export function getAgeInYears(dateOfBirth: Date, showDate: Date): number {
  const ageInMonths = getAgeInMonths(dateOfBirth, showDate);
  return Math.floor(ageInMonths / 12 * 100) / 100; // Round to 2 decimal places
}

/**
 * Get age class name
 */
export function getAgeClassName(ageClass: string): string {
  const classNames: Record<string, string> = {
    A: 'Minor Puppy (3-6 months)',
    B: 'Puppy (6-9 months)',
    C: 'Junior (9-18 months)',
    D: 'Intermediate (12-24 months)',
    E: 'Novice (18+ months)',
    F: 'Open (6+ months)',
    G: 'Champion',
    H: 'Veteran (7+ years)',
  };
  return classNames[ageClass] || ageClass;
}






