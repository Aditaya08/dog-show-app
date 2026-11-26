type Sex = 'MALE' | 'FEMALE';
type BreedAward = 'BOB' | 'RBOB' | 'NONE';
type AdvancementTarget = 'GROUP' | 'BEST_IN_SHOW' | 'PUPPY' | 'CC' | 'RCC';

export type RulePreviewFacts =
  | {
      kind: 'CLASSIFICATION';
      sex?: Sex;
      /** Caller-supplied completed months on the profile's captured first day of show. */
      ageInCompletedMonths?: number;
      bredAndConceivedInIndia?: boolean;
      championAtEntry?: boolean;
      /** Championship status for the show, which may have changed after entry. */
      isChampion?: boolean;
    }
  | {
      kind: 'ADVANCEMENT';
      target: AdvancementTarget;
      breedAward?: BreedAward;
      isChampion?: boolean;
      hasCC?: boolean;
      groupNumber?: number;
      groupPlacement?: number;
    };

type Decision = {
  status: 'ELIGIBLE' | 'INELIGIBLE' | 'REQUIRES_REVIEW';
  reason: string;
};

type PublishedClass = {
  name: string;
  maleCode?: string;
  femaleCode?: string;
  combinedCode?: string;
  publishedAgeMonths?: [number, number];
  evidence?: 'BRED_AND_CONCEIVED_IN_INDIA' | 'CHAMPION_AT_ENTRY';
};

type Advancement = {
  groupCount: number;
  indigenousBreedsGroup: number;
  indigenousGroupFinalists: number;
  breedQualifier: ('BOB' | 'RBOB')[];
  nonChampionAlsoRequires: 'CC';
  bestInShowLineupSize: number;
  bestInShowPlacements: number;
};

type ClassPreview = Decision & {
  name: string;
  classCode?: string;
  publishedAgeMonths?: [number, number];
};

export type RulePreview =
  | { kind: RulePreviewFacts['kind']; status: 'REQUIRES_REVIEW'; reason: 'UNSUPPORTED_SNAPSHOT' }
  | (Decision & { kind: 'CLASSIFICATION'; classes: ClassPreview[] })
  | (Decision & { kind: 'ADVANCEMENT'; target: AdvancementTarget; advancement: Advancement });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isWholeNumber(value: unknown, minimum: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= minimum;
}

function hasOnlyFields(input: Record<string, unknown>, fields: readonly string[]) {
  return Object.keys(input).every(field => fields.includes(field));
}

export function parseRulePreviewFacts(input: unknown): RulePreviewFacts | null {
  if (!isRecord(input)) return null;

  if (input.kind === 'CLASSIFICATION') {
    const { kind, sex, ageInCompletedMonths, bredAndConceivedInIndia, championAtEntry, isChampion } = input;
    if (!hasOnlyFields(input, ['kind', 'sex', 'ageInCompletedMonths', 'bredAndConceivedInIndia', 'championAtEntry', 'isChampion']) ||
        (sex !== undefined && sex !== 'MALE' && sex !== 'FEMALE') ||
        (ageInCompletedMonths !== undefined && !isWholeNumber(ageInCompletedMonths, 0)) ||
        (bredAndConceivedInIndia !== undefined && typeof bredAndConceivedInIndia !== 'boolean') ||
        (championAtEntry !== undefined && typeof championAtEntry !== 'boolean') ||
        (isChampion !== undefined && typeof isChampion !== 'boolean')) return null;

    return { kind, sex, ageInCompletedMonths, bredAndConceivedInIndia, championAtEntry, isChampion };
  }

  if (input.kind === 'ADVANCEMENT') {
    const { kind, target, breedAward, isChampion, hasCC, groupNumber, groupPlacement } = input;
    if (!hasOnlyFields(input, ['kind', 'target', 'breedAward', 'isChampion', 'hasCC', 'groupNumber', 'groupPlacement']) ||
        (target !== 'GROUP' && target !== 'BEST_IN_SHOW' && target !== 'PUPPY' && target !== 'CC' && target !== 'RCC') ||
        (breedAward !== undefined && breedAward !== 'BOB' && breedAward !== 'RBOB' && breedAward !== 'NONE') ||
        (isChampion !== undefined && typeof isChampion !== 'boolean') ||
        (hasCC !== undefined && typeof hasCC !== 'boolean') ||
        (groupNumber !== undefined && !isWholeNumber(groupNumber, 1)) ||
        (groupPlacement !== undefined && !isWholeNumber(groupPlacement, 1))) return null;

    return { kind, target, breedAward, isChampion, hasCC, groupNumber, groupPlacement };
  }

  return null;
}

function readClass(input: unknown): PublishedClass | null {
  if (!isRecord(input)) return null;
  const { name, maleCode, femaleCode, combinedCode, publishedAgeMonths, evidence } = input;
  if (!hasOnlyFields(input, ['name', 'maleCode', 'femaleCode', 'combinedCode', 'publishedAgeMonths', 'evidence']) ||
      typeof name !== 'string' || !name.trim() ||
      (combinedCode === undefined
        ? typeof maleCode !== 'string' || !maleCode.trim() || typeof femaleCode !== 'string' || !femaleCode.trim()
        : typeof combinedCode !== 'string' || !combinedCode.trim() || maleCode !== undefined || femaleCode !== undefined) ||
      (evidence !== undefined && evidence !== 'BRED_AND_CONCEIVED_IN_INDIA' && evidence !== 'CHAMPION_AT_ENTRY')) return null;

  const base: PublishedClass = {
    name,
    maleCode: typeof maleCode === 'string' ? maleCode : undefined,
    femaleCode: typeof femaleCode === 'string' ? femaleCode : undefined,
    combinedCode: typeof combinedCode === 'string' ? combinedCode : undefined,
    evidence,
  };
  if (publishedAgeMonths === undefined) {
    return evidence !== undefined || name === 'Open' ? base : null;
  }
  if (evidence !== undefined || !Array.isArray(publishedAgeMonths) || publishedAgeMonths.length !== 2) return null;
  const [minimum, maximum] = publishedAgeMonths as unknown[];
  if (!isWholeNumber(minimum, 0) || !isWholeNumber(maximum, minimum)) return null;
  return { ...base, publishedAgeMonths: [minimum, maximum] };
}

function readClasses(input: unknown): PublishedClass[] | null {
  if (!isRecord(input) || !hasOnlyFields(input, [
    'ageReference', 'ageBoundaryConvention', 'classes', 'puppiesOnlyPuppyClass', 'championsNormallyChampionClass',
  ]) ||
      input.ageReference !== 'FIRST_DAY_OF_SHOW' ||
      (input.puppiesOnlyPuppyClass !== undefined && input.puppiesOnlyPuppyClass !== true) ||
      (input.championsNormallyChampionClass !== undefined && input.championsNormallyChampionClass !== true) ||
      input.ageBoundaryConvention !== 'UNCONFIRMED' || !Array.isArray(input.classes) || !input.classes.length) return null;
  const classes = input.classes.map(readClass);
  if (!classes.every((candidate): candidate is PublishedClass => candidate !== null)) return null;
  const codes = classes.flatMap(candidate => candidate.combinedCode ? [candidate.combinedCode] : [candidate.maleCode, candidate.femaleCode]);
  return new Set(codes).size === codes.length ? classes : null;
}

function readAdvancement(input: unknown): Advancement | null {
  if (!isRecord(input)) return null;
  if (!hasOnlyFields(input, [
    'groupCount', 'indigenousBreedsGroup', 'indigenousGroupFinalists', 'breedQualifier',
    'nonChampionAlsoRequires', 'bestInShowLineupSize', 'bestInShowPlacements',
  ])) return null;
  const {
    groupCount, indigenousBreedsGroup, indigenousGroupFinalists, breedQualifier,
    nonChampionAlsoRequires, bestInShowLineupSize, bestInShowPlacements,
  } = input;
  if (!isWholeNumber(groupCount, 1) || !isWholeNumber(indigenousBreedsGroup, 1) || indigenousBreedsGroup > groupCount ||
      !isWholeNumber(indigenousGroupFinalists, 1) || !isWholeNumber(bestInShowLineupSize, indigenousGroupFinalists) ||
      !isWholeNumber(bestInShowPlacements, 1) || bestInShowPlacements > bestInShowLineupSize ||
      !Array.isArray(breedQualifier) || !breedQualifier.length ||
      !breedQualifier.every((award: unknown) => award === 'BOB' || award === 'RBOB') ||
      nonChampionAlsoRequires !== 'CC') return null;

  return {
    groupCount, indigenousBreedsGroup, indigenousGroupFinalists, breedQualifier: [...breedQualifier],
    nonChampionAlsoRequires, bestInShowLineupSize, bestInShowPlacements,
  };
}

function classDecision(
  rule: PublishedClass,
  facts: Extract<RulePreviewFacts, { kind: 'CLASSIFICATION' }>,
  puppyRestrictionMayApply: boolean,
): Decision {
  if (rule.publishedAgeMonths) {
    const [minimum, maximum] = rule.publishedAgeMonths;
    const age = facts.ageInCompletedMonths;
    if (age === undefined) return { status: 'REQUIRES_REVIEW', reason: 'MISSING_AGE' };
    if (age < minimum || age > maximum) return { status: 'INELIGIBLE', reason: 'OUTSIDE_PUBLISHED_AGE_BAND' };
    if (age === minimum || age === maximum) return { status: 'REQUIRES_REVIEW', reason: 'AGE_CUTOFF_UNCONFIRMED' };
  }

  if (facts.championAtEntry === true && facts.isChampion === false) {
    return { status: 'REQUIRES_REVIEW', reason: 'CONFLICTING_CHAMPION_FACTS' };
  }
  if (rule.evidence) {
    const isChampionClass = rule.evidence === 'CHAMPION_AT_ENTRY';
    if (isChampionClass && facts.isChampion === true && facts.championAtEntry !== true) {
      return { status: 'REQUIRES_REVIEW', reason: 'CHAMPION_ENTRY_TIMING_UNCONFIRMED' };
    }
    const supplied = isChampionClass ? facts.championAtEntry : facts.bredAndConceivedInIndia;
    if (supplied === undefined) return { status: 'REQUIRES_REVIEW', reason: 'QUALIFICATION_FACT_MISSING' };
    if (!supplied) return { status: 'INELIGIBLE', reason: 'QUALIFICATION_NOT_MET' };
  }

  if (rule.evidence !== 'CHAMPION_AT_ENTRY' && (facts.championAtEntry !== false || facts.isChampion !== false)) {
    return { status: 'REQUIRES_REVIEW', reason: 'CHAMPION_CLASS_REQUIREMENT_UNCONFIRMED' };
  }
  if (rule.name !== 'Puppy' && puppyRestrictionMayApply) {
    return { status: 'REQUIRES_REVIEW', reason: 'PUPPY_CLASS_RESTRICTION_UNCONFIRMED' };
  }
  if (!rule.combinedCode && !facts.sex) return { status: 'REQUIRES_REVIEW', reason: 'MISSING_SEX' };
  return { status: 'ELIGIBLE', reason: 'DOCUMENTED_CLASS_CONDITIONS_MET' };
}

function advancementDecision(rule: Advancement, facts: Extract<RulePreviewFacts, { kind: 'ADVANCEMENT' }>): Decision {
  if (facts.target === 'PUPPY' || facts.target === 'CC' || facts.target === 'RCC') {
    return { status: 'REQUIRES_REVIEW', reason: 'ADVANCEMENT_PATH_UNCONFIRMED' };
  }
  if (facts.groupNumber !== undefined && facts.groupNumber > rule.groupCount) {
    return { status: 'INELIGIBLE', reason: 'GROUP_OUTSIDE_SCHEDULE' };
  }
  if (facts.breedAward !== undefined && (facts.breedAward === 'NONE' || !rule.breedQualifier.includes(facts.breedAward))) {
    return { status: 'INELIGIBLE', reason: 'BREED_QUALIFIER_REQUIRED' };
  }
  if (facts.isChampion === false && facts.hasCC === false) {
    return { status: 'INELIGIBLE', reason: 'NON_CHAMPION_REQUIRES_CC' };
  }
  if (facts.breedAward === undefined) return { status: 'REQUIRES_REVIEW', reason: 'MISSING_BREED_AWARD' };
  if (facts.isChampion !== true && facts.hasCC !== true) {
    return { status: 'REQUIRES_REVIEW', reason: 'MISSING_CHAMPION_OR_CC_FACT' };
  }
  if (facts.target === 'GROUP') return { status: 'ELIGIBLE', reason: 'GROUP_QUALIFICATION_MET' };

  if (facts.groupNumber === undefined) return { status: 'REQUIRES_REVIEW', reason: 'MISSING_GROUP' };
  if (facts.groupNumber !== rule.indigenousBreedsGroup) {
    return { status: 'REQUIRES_REVIEW', reason: 'GROUP_FINALIST_QUOTA_UNCONFIRMED' };
  }
  if (facts.groupPlacement === undefined) return { status: 'REQUIRES_REVIEW', reason: 'MISSING_GROUP_PLACEMENT' };
  return facts.groupPlacement <= rule.indigenousGroupFinalists
    ? { status: 'ELIGIBLE', reason: 'INDIGENOUS_GROUP_FINALIST' }
    : { status: 'INELIGIBLE', reason: 'OUTSIDE_INDIGENOUS_GROUP_FINALISTS' };
}

/** Preview a versioned persisted definition. The caller supplies facts, and no state is changed. */
export function evaluateRulePreview(definition: unknown, facts: RulePreviewFacts): RulePreview {
  const unsupported = { kind: facts.kind, status: 'REQUIRES_REVIEW', reason: 'UNSUPPORTED_SNAPSHOT' } as const;
  if (!isRecord(definition) || definition.templateId !== 'madras-canine-club-2026' ||
      definition.schemaVersion !== 1 || definition.status !== 'DRAFT') return unsupported;

  if (facts.kind === 'ADVANCEMENT') {
    const advancement = readAdvancement(definition.advancement);
    if (!advancement) return unsupported;
    return { kind: facts.kind, target: facts.target, advancement, ...advancementDecision(advancement, facts) };
  }

  const rules = readClasses(definition.classSchedule);
  if (!rules) return unsupported;
  const puppyBand = rules.find(rule => rule.name === 'Puppy')?.publishedAgeMonths;
  const minorPuppyBand = rules.find(rule => rule.name === 'Minor Puppy')?.publishedAgeMonths;
  if (!puppyBand || !minorPuppyBand) return unsupported;
  // The snapshot gives the age bands, but it does not settle the interaction with puppy-only entry.
  const puppyRestrictionMayApply = facts.ageInCompletedMonths === undefined ||
    facts.ageInCompletedMonths <= Math.max(puppyBand[1], minorPuppyBand[1]);
  const classes = rules.map(rule => ({
    name: rule.name,
    classCode: rule.combinedCode ?? (facts.sex === 'MALE' ? rule.maleCode : facts.sex === 'FEMALE' ? rule.femaleCode : undefined),
    publishedAgeMonths: rule.publishedAgeMonths,
    ...classDecision(rule, facts, puppyRestrictionMayApply),
  }));
  const eligible = classes.filter(candidate => candidate.status === 'ELIGIBLE');
  const context = { kind: facts.kind, classes } as const;
  if (eligible.length > 1) return { ...context, status: 'REQUIRES_REVIEW', reason: 'CLASS_CHOICE_UNCONFIRMED' };
  if (classes.some(candidate => candidate.status === 'REQUIRES_REVIEW')) {
    return { ...context, status: 'REQUIRES_REVIEW', reason: 'CLASS_CONDITIONS_REQUIRE_REVIEW' };
  }
  if (eligible.length === 1) {
    return { ...context, status: 'ELIGIBLE', reason: 'ONE_DOCUMENTED_CLASS_MATCH' };
  }
  return { ...context, status: 'INELIGIBLE', reason: 'NO_DOCUMENTED_CLASS_MATCH' };
}
