import breedsData from '../../../database/breeds.json';

interface BreedGroups {
  breeds: Record<string, string[]>;
  groupNames: Record<string, string>;
}

const breedDatabase = breedsData as BreedGroups;

/**
 * Get breed group number (1-10) for a given breed
 */
export function getBreedGroup(breed: string): number | null {
  for (const [groupKey, breeds] of Object.entries(breedDatabase.breeds)) {
    if (breeds.includes(breed)) {
      const groupNum = parseInt(groupKey.split(' ')[1]);
      return groupNum;
    }
  }
  return null;
}

/**
 * Get all breeds for a specific group
 */
export function getBreedsByGroup(groupNumber: number): string[] {
  const groupKey = `Group ${groupNumber}`;
  return breedDatabase.breeds[groupKey] || [];
}

/**
 * Get all available breeds
 */
export function getAllBreeds(): string[] {
  const allBreeds: string[] = [];
  for (const breeds of Object.values(breedDatabase.breeds)) {
    allBreeds.push(...breeds);
  }
  return allBreeds.sort();
}

/**
 * Get group name for a group number
 */
export function getGroupName(groupNumber: number): string {
  const groupKey = `Group ${groupNumber}`;
  return breedDatabase.groupNames[groupKey] || `Group ${groupNumber}`;
}

export default breedDatabase;






