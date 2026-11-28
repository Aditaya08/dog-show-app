import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Table, proportional, type TableColumn } from '@astryxdesign/core/Table';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { ArrowLeft, CircleAlert, RefreshCw, ScrollText } from 'lucide-react';
import { resultService, type ResultCategoryName, type ShowResultsResponse, type ShowResultRecord } from '../services/resultService';
import { showService, type ShowResponse } from '../services/showService';

type PageState = 'loading' | 'ready' | 'permission' | 'error';

function responseStatus(error: unknown): number | null {
  if (typeof error !== 'object' || error === null || !('response' in error)) return null;
  const response = error.response;
  if (typeof response !== 'object' || response === null || !('status' in response)) return null;
  return typeof response.status === 'number' ? response.status : null;
}

function categoryLabel(category: ResultCategoryName): string {
  if (category === 'breed') return 'Breed results';
  if (category === 'group') return 'Group results';
  return 'Show results';
}

function awardLabel(awardType: string): string {
  return awardType.replace(/_/g, ' ');
}

type ResultRow = { [Key in keyof ShowResultRecord]: ShowResultRecord[Key] };

function DogDetails({ record }: { record: ShowResultRecord }) {
  return (
    <section className="min-w-0 break-words">
      <Text as="p" weight="semibold">{record.dogName}</Text>
      <Text as="p" type="supporting">{record.breedName} · {record.gender === 'MALE' ? 'Male' : 'Female'}</Text>
    </section>
  );
}

const resultColumns: TableColumn<ResultRow>[] = [
  { key: 'awardType', header: 'Award', renderCell: (record) => <Text weight="semibold">{awardLabel(record.awardType)}</Text> },
  { key: 'exhibitNumber', header: 'Exhibit', renderCell: (record) => <Text type="code">{record.exhibitNumber}</Text> },
  { key: 'dogName', header: 'Dog / breed', width: proportional(2), renderCell: (record) => <DogDetails record={record} /> },
  { key: 'breedGroup', header: 'Group' },
  { key: 'judgeName', header: 'Judge', renderCell: (record) => <Text>{record.judgeName || 'Judge not recorded'}</Text> },
  { key: 'ringNumber', header: 'Ring', renderCell: (record) => <Text>{record.ringNumber === null ? 'Ring not recorded' : `Ring ${record.ringNumber}`}</Text> },
];

function showDateLabel(value: string | undefined): string {
  if (!value) return 'Show date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Show date unavailable'
    : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export default function ShowResultsPage() {
  const { showId } = useParams<{ showId: string }>();
  // Reset the entire scope before the first render of a different show.
  return <ShowResultsScope key={showId ?? 'no-show'} showId={showId} />;
}

function ShowResultsScope({ showId }: { showId: string | undefined }) {
  const [state, setState] = useState<PageState>('loading');
  const [data, setData] = useState<ShowResultsResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const [show, setShow] = useState<ShowResponse | null>(null);
  const [metadataState, setMetadataState] = useState<'loading' | 'ready' | 'error'>('loading');
  const requestId = useRef(0);
  const mounted = useRef(false);

  const loadResults = useCallback(async () => {
    if (!mounted.current) return;
    const request = ++requestId.current;
    const isCurrent = () => mounted.current && request === requestId.current;
    setData(null);
    if (!showId) {
      setErrorMessage('A show must be selected before results can be opened.');
      setState('error');
      return;
    }

    setState('loading');
    setErrorMessage('');
    try {
      const response = await resultService.getShowResults(showId);
      if (!isCurrent()) return;
      setData(response);
      setState('ready');
    } catch (error) {
      if (!isCurrent()) return;
      const status = responseStatus(error);
      if (status === 401 || status === 403) {
        setState('permission');
        setErrorMessage(status === 401
          ? 'Your session is not authorized to view these results. Sign in with an administrator account.'
          : 'Results are restricted to show administrators. Contact a show administrator if you need access.');
      } else {
        setState('error');
        setErrorMessage('Results could not be loaded. Check your connection and try again.');
      }
    }
  }, [showId]);

  useEffect(() => {
    mounted.current = true;
    void loadResults();
    return () => {
      mounted.current = false;
      requestId.current += 1;
    };
  }, [loadResults]);

  useEffect(() => {
    let current = true;
    if (!showId) {
      setMetadataState('error');
      return;
    }
    void showService.getShowById(showId).then(
      (response) => {
        if (!current) return;
        setShow(response);
        setMetadataState('ready');
      },
      () => {
        if (current) setMetadataState('error');
      },
    );
    return () => { current = false; };
  }, [showId]);

  const recordCount = data?.categories.reduce((count, category) => count + category.results.length, 0) ?? 0;

  return (
    <section aria-label="Show results" className="mx-auto w-full max-w-7xl min-w-0 space-y-6 p-4 sm:space-y-8 sm:p-6 lg:p-8">
      <header className="border-b border-[var(--color-border)] pb-6 sm:pb-8">
        <Link
          className="mb-7 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-[var(--color-text-secondary)] underline-offset-4 hover:text-[var(--color-accent)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          to={showId ? `/show/${showId}` : '/dashboard'}
        >
          <Icon icon={ArrowLeft} size="sm" />
          Show overview
        </Link>
        <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <section className="min-w-0 space-y-3 break-words">
            <Text as="p" type="label" color="accent">Cynora · show record</Text>
            <Heading level={1} type="display-2">Results</Heading>
            <Text as="p" weight="semibold">
              {show?.showName.trim() || (metadataState === 'loading' ? 'Loading show details…' : 'Show name unavailable')}
            </Text>
            <Text as="p" color="secondary">
              {metadataState === 'loading' ? 'Loading show date…' : showDateLabel(show?.showDate)}
            </Text>
            <Text as="p" color="secondary">Recorded awards for this show.</Text>
          </section>
          <aside className="flex shrink-0 flex-wrap items-center gap-3 border-l-2 border-[var(--color-warning)] pl-4" aria-label="Results status">
            <Text weight="semibold">Provisional</Text>
            {state === 'ready' && <Text type="code" color="secondary">{recordCount} records</Text>}
          </aside>
        </section>
      </header>

      <aside className="flex items-start gap-3 border-b border-[var(--color-border)] pb-5" aria-label="Provisional results notice">
        <Icon icon={ScrollText} size="sm" />
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-text-secondary)]">
          Provisional results may be incomplete. Placements, eligibility, ties and progression are not confirmed.
        </p>
      </aside>

      {state === 'loading' && (
        <section aria-busy="true" className="min-h-48 border-b border-[var(--color-border)] py-8">
          <p className="text-[var(--color-text-secondary)]" role="status">Loading provisional results…</p>
        </section>
      )}

      {(state === 'permission' || state === 'error') && (
        <section className="flex flex-col items-start gap-4 border-b border-[var(--color-border)] py-8 sm:flex-row sm:items-center sm:justify-between" role="alert">
          <section className="flex items-start gap-3">
            <Icon icon={CircleAlert} size="md" />
            <section>
              <Heading level={2} className="font-semibold text-[var(--color-text-primary)]">
                {state === 'permission' ? 'Administrator access required' : 'Results unavailable'}
              </Heading>
              <p className="mt-1 max-w-xl text-sm text-[var(--color-text-secondary)]">{errorMessage}</p>
            </section>
          </section>
          {state === 'error' && (
            <Button
              label="Retry"
              variant="secondary"
              icon={<Icon icon={RefreshCw} size="sm" />}
              onClick={() => { void loadResults(); }}
            />
          )}
        </section>
      )}

      {state === 'ready' && data && (
        recordCount === 0 ? (
          <section className="border-b border-[var(--color-border)] py-10" aria-labelledby="empty-results-title">
            <Heading level={2} className="text-xl font-semibold text-[var(--color-text-primary)]" id="empty-results-title">No result records</Heading>
            <p className="mt-2 max-w-xl text-sm text-[var(--color-text-secondary)]">
              No result records were returned for this show. This does not indicate whether judging is complete.
            </p>
          </section>
        ) : (
          <section className="space-y-9" aria-label="Provisional result categories">
            {data.categories.map(({ category, results }) => (
              <section aria-labelledby={`results-${category}`} key={category}>
                <header className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[var(--color-border)] pb-3">
                  <Heading level={2} className="text-xl font-semibold text-[var(--color-text-primary)]" id={`results-${category}`}>
                    {categoryLabel(category)}
                  </Heading>
                  <Text type="code" color="secondary">
                    {results.length} {results.length === 1 ? 'record' : 'records'}
                  </Text>
                </header>
                {results.length === 0 ? (
                  <p className="py-4 text-sm text-[var(--color-text-secondary)]">No records in this category.</p>
                ) : (
                  <>
                    <section className="hidden min-w-0 lg:block" aria-label={`${categoryLabel(category)} records`}>
                      <Table<ResultRow>
                        data={results}
                        columns={resultColumns}
                        idKey="id"
                        dividers="rows"
                        textOverflow="wrap"
                        verticalAlign="top"
                        aria-labelledby={`results-${category}`}
                      />
                    </section>
                    <ul className="min-w-0 divide-y divide-[var(--color-border)] lg:hidden" aria-label={categoryLabel(category)}>
                      {results.map((record) => (
                        <li className="min-w-0 break-words py-4" key={record.id}>
                          <section className="grid min-w-0 grid-cols-2 gap-3">
                            <dl className="min-w-0">
                              <dt><Text type="supporting">Award</Text></dt>
                              <dd><Text weight="semibold">{awardLabel(record.awardType)}</Text></dd>
                            </dl>
                            <dl className="min-w-0">
                              <dt><Text type="supporting">Exhibit</Text></dt>
                              <dd><Text type="code">{record.exhibitNumber}</Text></dd>
                            </dl>
                            <dl className="col-span-2 min-w-0">
                              <dt><Text type="supporting">Dog / breed</Text></dt>
                              <dd><DogDetails record={record} /></dd>
                            </dl>
                            <dl className="min-w-0">
                              <dt><Text type="supporting">Group</Text></dt>
                              <dd><Text>Group {record.breedGroup}</Text></dd>
                            </dl>
                            <dl className="min-w-0">
                              <dt><Text type="supporting">Ring</Text></dt>
                              <dd><Text>{record.ringNumber === null ? 'Ring not recorded' : `Ring ${record.ringNumber}`}</Text></dd>
                            </dl>
                            <dl className="col-span-2 min-w-0">
                              <dt><Text type="supporting">Judge</Text></dt>
                              <dd><Text>{record.judgeName || 'Judge not recorded'}</Text></dd>
                            </dl>
                          </section>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            ))}
          </section>
        )
      )}
    </section>
  );
}
