import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { useAuth } from '../context/AuthContext';
import { awardService } from '../services/awardService';
import { showService } from '../services/showService';
import AwardEntry from './judging/AwardEntry';

export type AwardType = 'BOB' | 'RBOB' | 'CC' | 'RCC';

export interface ExhibitRecord {
  registrationId: string;
  exhibitNumber: string;
  dogName: string;
  ownerName?: string | null;
  breedName?: string;
  ageClass?: string;
  awardId?: string;
}

interface BreedRow {
  type: 'breed';
  breedName: string;
  groupNumber: number;
  groupName?: string;
  entryCount: number;
  awards?: Partial<Record<AwardType, ExhibitRecord | null>>;
}

interface GridGroup {
  type: 'group';
  groupNumber: number;
  groupName?: string;
}

type GridRow = BreedRow | GridGroup | { type: 'separator' };

interface ShowRecord {
  showName?: string;
  show_name?: string;
  showDate?: string;
  show_date?: string;
  venue?: string;
  city?: string;
}

const AWARD_FIELDS: Array<{ type: AwardType; label: string }> = [
  { type: 'BOB', label: 'Best of Breed' },
  { type: 'RBOB', label: 'Reserve Best of Breed' },
  { type: 'CC', label: 'CC' },
  { type: 'RCC', label: 'RCC' },
];

function errorMessage(error: unknown) {
  const response = (error as { response?: { status?: number; data?: { error?: string; message?: string } } })?.response;
  if (response?.status === 403) return 'Award writes are restricted by the API to Admin and Super Admin roles.';
  return response?.data?.message || response?.data?.error || 'The request could not be completed. Try again.';
}

function formatShowDate(value?: string) {
  if (!value) return null;
  const dateOnly = value.match(/^(\d{4}-\d{2}-\d{2})(?:T00:00:00(?:\.000)?(?:Z|\+00:00))?$/);
  const parsed = new Date(dateOnly ? `${dateOnly[1]}T00:00:00` : value);
  return Number.isNaN(parsed.getTime()) ? null : new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(parsed);
}

export default function AwardJudgingPage() {
  const { showId } = useParams<{ showId: string }>();
  // A route change must discard the previous show's records before rendering.
  return <AwardJudgingWorkspace key={showId || ''} showId={showId} />;
}

function AwardJudgingWorkspace({ showId }: { showId?: string }) {
  const { user } = useAuth();
  const canRecord = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const [show, setShow] = useState<ShowRecord | null>(null);
  const [gridData, setGridData] = useState<GridRow[]>([]);
  const [filterGroup, setFilterGroup] = useState('all');
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState('');
  const mounted = useRef(false);
  const requestId = useRef(0);

  const loadGridData = useCallback(async () => {
    if (!mounted.current) return;
    const request = ++requestId.current;
    const isCurrent = () => mounted.current && requestId.current === request;
    setShow(null);
    setGridData([]);
    setNotice('');
    setFilterGroup('all');
    if (!showId) {
      setPageError('A show must be selected before judging can be opened.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setPageError('');
    try {
      const [showData, rows] = await Promise.all([
        showService.getShowById(showId),
        awardService.getAwardGridData(showId),
      ]);
      if (!isCurrent()) return;
      setShow(showData as ShowRecord);
      setGridData((rows || []) as GridRow[]);
    } catch (error) {
      if (isCurrent()) setPageError(errorMessage(error));
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [showId]);

  useEffect(() => {
    mounted.current = true;
    void loadGridData();
    return () => {
      mounted.current = false;
      requestId.current += 1;
    };
  }, [loadGridData]);

  const breedRows = useMemo(() => gridData.filter((row): row is BreedRow => row.type === 'breed'), [gridData]);
  const groups = useMemo(() => {
    const grouped = new Map<number, { number: number; name?: string; breeds: BreedRow[] }>();
    gridData.forEach((row) => {
      if (row.type === 'group') {
        const existing = grouped.get(row.groupNumber);
        grouped.set(row.groupNumber, { number: row.groupNumber, name: row.groupName || existing?.name, breeds: existing?.breeds || [] });
      } else if (row.type === 'breed') {
        const group = grouped.get(row.groupNumber) || { number: row.groupNumber, name: row.groupName, breeds: [] };
        group.breeds.push(row);
        grouped.set(row.groupNumber, group);
      }
    });
    return Array.from(grouped.values()).sort((a, b) => a.number - b.number);
  }, [gridData]);
  const visibleGroups = groups.filter((group) => filterGroup === 'all' || String(group.number) === filterGroup);
  const displayedRequest = requestId.current;
  const isDisplayedRequest = () => mounted.current && requestId.current === displayedRequest && !loading && !pageError;
  const recordAward = async (breed: BreedRow, type: AwardType, exhibit: ExhibitRecord) => {
    if (!showId || !canRecord) throw new Error('This account cannot record awards.');
    if (!isDisplayedRequest()) return;
    setNotice('');
    const saved = await awardService.createAward(showId, { registrationId: exhibit.registrationId, awardType: type });
    if (!isDisplayedRequest()) return;
    setGridData((rows) => rows.map((row) => row.type === 'breed' && row.groupNumber === breed.groupNumber && row.breedName === breed.breedName
      ? { ...row, awards: { ...row.awards, [type]: { ...exhibit, awardId: saved.id } } }
      : row));
    setNotice(`${type} recorded for exhibit ${exhibit.exhibitNumber}.`);
  };

  const removeAward = async (breed: BreedRow, type: AwardType, award: ExhibitRecord) => {
    if (!canRecord || !award.awardId) return;
    if (!isDisplayedRequest()) return;
    setNotice('');
    await awardService.deleteAward(award.awardId);
    if (!isDisplayedRequest()) return;
    setGridData((rows) => rows.map((row) => row.type === 'breed' && row.groupNumber === breed.groupNumber && row.breedName === breed.breedName
      ? { ...row, awards: { ...row.awards, [type]: null } }
      : row));
    setNotice(`${type} decision removed for ${breed.breedName}.`);
  };

  const title = show?.showName || show?.show_name || 'Judging ledger';
  const date = formatShowDate(show?.showDate || show?.show_date);

  return (
    <section aria-label="Award judging workspace" className="mx-auto w-full max-w-screen-2xl px-4 py-6 text-[var(--color-text-primary)] sm:px-6 sm:py-8 lg:px-10">
      <header className="mb-8 border-b border-[var(--color-border)] pb-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-text-secondary)]">Competition record</p>
        <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <section className="min-w-0">
            <Heading level={1} className="text-3xl leading-tight text-[var(--color-text-accent)] sm:text-4xl">Judging ledger</Heading>
            <Text as="p">Human decisions, recorded exhibit by exhibit.</Text>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--color-text-secondary)]">
              <li><strong className="font-medium text-[var(--color-text-primary)]">{title}</strong></li>
              {date && <li><time dateTime={show?.showDate || show?.show_date}>{date}</time></li>}
              {show?.venue && <li>{show.venue}{show.city ? `, ${show.city}` : ''}</li>}
            </ul>
          </section>
          {showId && <Link to={`/show/${showId}`} className="inline-flex min-h-11 w-fit items-center rounded-lg px-3 text-sm font-semibold text-[var(--color-text-accent)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]">Back to show overview</Link>}
        </section>
      </header>

      <section aria-label="Supported awards" className="mb-6 border-l-4 border-[var(--color-warning)] bg-[var(--color-background-surface)] px-4 py-3 sm:px-5">
        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]"><strong className="font-semibold text-[var(--color-text-accent)]">This view exposes four award fields:</strong> BOB, RBOB, CC, and RCC. Later-stage placements and official class eligibility are not configured here. Exhibit lookup confirms show and breed; the judge chooses the recipient.</p>
      </section>

      {!canRecord && <section role="status" className="mb-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-background-surface)] p-4"><Heading level={2} className="text-base">Read-only judging access</Heading><Text as="p">The current API allows award writes only for Admin and Super Admin roles. Existing decisions remain visible to this account.</Text></section>}

      <section aria-labelledby="breed-records-heading">
        <header className="mb-4 flex flex-col gap-4 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <section><Heading level={2} id="breed-records-heading" className="text-xl text-[var(--color-text-accent)]">Breed records</Heading><Text as="p">Search an exhibit within its breed, validate it, then record the judge’s decision.</Text></section>
          <label className="flex w-full flex-col gap-1 text-sm font-medium sm:w-56">Show group
            <select value={filterGroup} onChange={(event) => setFilterGroup(event.target.value)} className="min-h-11 rounded-lg border border-[var(--color-border)] bg-[var(--color-background-surface)] px-3 text-[var(--color-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]">
              <option value="all">All groups</option>{groups.map((group) => <option key={group.number} value={group.number}>Group {group.number}{group.name ? ` · ${group.name}` : ''}</option>)}
            </select>
          </label>
        </header>

        {notice && <p role="status" aria-live="polite" className="mb-4 rounded-lg bg-[var(--color-background-surface)] px-4 py-3 text-sm text-[var(--color-text-accent)]">{notice}</p>}
        {pageError && <section role="alert" className="rounded-lg border border-[var(--color-border-error)] bg-[var(--color-error-muted)] p-5 text-[var(--color-text-error)]"><Heading level={3} className="text-lg">Judging data could not be loaded</Heading><Text as="p">{pageError}</Text><section className="mt-4"><Button label="Try again" variant="secondary" onClick={() => void loadGridData()} /></section></section>}
        {loading && !pageError && <section role="status" aria-live="polite" className="py-12 text-center"><Text color="secondary">Loading show and judging records…</Text></section>}
        {!loading && !pageError && breedRows.length === 0 && <section className="border-y border-[var(--color-border)] py-10 text-center"><Heading level={3} className="text-xl">No breed records were returned</Heading><Text as="p">The award grid returned no breed rows for this show.</Text></section>}
        {!loading && !pageError && breedRows.length > 0 && visibleGroups.length === 0 && <p className="py-8 text-center text-[var(--color-text-secondary)]">No group matches this filter.</p>}

        {!loading && !pageError && visibleGroups.map((group) => <section key={group.number} aria-labelledby={`group-${group.number}-heading`} className="mb-9">
          <header className="mb-3 flex items-baseline gap-3 border-b border-[var(--color-border)] pb-2"><p className="font-[var(--font-family-code)] text-sm font-semibold text-[var(--color-text-accent)]">{String(group.number).padStart(2, '0')}</p><Heading level={3} id={`group-${group.number}-heading`} className="text-lg text-[var(--color-text-accent)]">{group.name || `Group ${group.number}`}</Heading><Text color="secondary">{group.breeds.length} {group.breeds.length === 1 ? 'breed' : 'breeds'}</Text></header>
          <ul className="divide-y divide-[var(--color-border)]">{group.breeds.map((breed) => <li key={`${breed.groupNumber}-${breed.breedName}`}><article className="py-5">
            <header className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><Heading level={4} className="text-base font-semibold">{breed.breedName}</Heading><Text color="secondary">{breed.entryCount} {breed.entryCount === 1 ? 'entry' : 'entries'}</Text></header>
            {breed.entryCount === 0
              ? <p className="text-sm text-[var(--color-text-secondary)]">No entries are registered for this breed.</p>
              : <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">{AWARD_FIELDS.map(({ type, label }) => <li key={type}><AwardEntry awardType={type} awardLabel={label} breedName={breed.breedName} showId={showId || ''} currentAward={breed.awards?.[type] || null} canRecord={canRecord} onRecord={(exhibit) => recordAward(breed, type, exhibit)} onRemove={() => { const award = breed.awards?.[type]; return award ? removeAward(breed, type, award) : Promise.resolve(); }} /></li>)}</ul>}
          </article></li>)}</ul>
        </section>)}
      </section>

      <footer className="mt-10 border-t border-[var(--color-border)] py-5"><Text as="p">This screen records exhibit selection and the award fields returned by the current API. It does not determine winners, class eligibility, or advancement.</Text></footer>
    </section>
  );
}

