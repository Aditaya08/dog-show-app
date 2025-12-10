export function calculateAgeInMonths(dateOfBirth: Date, showDate: Date): number {
  const years = showDate.getFullYear() - dateOfBirth.getFullYear();
  const months = showDate.getMonth() - dateOfBirth.getMonth();
  let totalMonths = years * 12 + months;
  if (showDate.getDate() < dateOfBirth.getDate()) totalMonths--;
  return totalMonths;
}

export function determineAgeClass(ageInMonths: number): string {
  if (ageInMonths >= 3 && ageInMonths < 6) return 'A';
  if (ageInMonths >= 6 && ageInMonths < 9) return 'B';
  if (ageInMonths >= 9 && ageInMonths < 18) return 'C';
  if (ageInMonths >= 12 && ageInMonths < 24) return 'D';
  if (ageInMonths >= 18 && ageInMonths < 84) return 'E';
  if (ageInMonths >= 84) return 'H';
  return 'F';
}

export interface Breed {
  id: string;
  name: string;
  groupNumber: number;
  groupName: string;
  origin?: string;
}

export function getGroupFromBreed(breedName: string, breeds: Breed[]): number {
  const breed = breeds.find(b => b.name === breedName);
  return breed?.groupNumber || 0;
}

export function generateExhibitNumber(lastNumber: number): string {
  const nextNum = lastNumber + 1;
  return `EXH-${String(nextNum).padStart(3, '0')}`;
}

