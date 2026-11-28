import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { Section } from '@astryxdesign/core/Section';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  CalendarDays,
  CircleAlert,
  ClipboardList,
  Clock3,
  Landmark,
  MapPin,
  RefreshCw,
  Ticket,
  Trophy,
  UsersRound,
} from 'lucide-react';
import api from '../services/api';
import { showService, type ShowResponse } from '../services/showService';

type OperationsSummary = {
  registrations: { total: number };
  ringsTotal: number;
  judgeAssignmentsTotal: number;
  recordedAwardsTotal: number;
};

type ShowRing = { id: string; ringNumber: number; label?: string | null };
type JudgeAssignment = {
  id: string;
  ringId: string;
  judgeName: string;
  stage: 'GROUP' | 'FINAL';
  groupNumber: number | null;
};
type LoadState<T> = { value: T | null; errorStatus: number | null };

const emptyLoadState = <T,>(): LoadState<T> => ({ value: null, errorStatus: null });

function responseStatus(error: unknown): number | null {
  if (typeof error !== 'object' || error === null || !('response' in error)) return null;
  const response = error.response;
  if (typeof response !== 'object' || response === null || !('status' in response)) return null;
  return typeof response.status === 'number' ? response.status : null;
}

function formatDate(value?: string | null): string {
  if (!value) return 'Not provided';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not provided';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(date);
}

function displayEnum(value?: string | null): string {
  if (!value) return 'Not specified';
  return value.toLowerCase().split('_').map((part) => part[0]?.toUpperCase() + part.slice(1)).join(' ');
}

function statusVariant(status?: string): 'neutral' | 'info' | 'success' | 'warning' {
  if (status === 'OPEN_FOR_ENTRIES') return 'success';
  if (status === 'ONGOING') return 'info';
  if (status === 'UPCOMING') return 'warning';
  return 'neutral';
}

function locationLabel(show: ShowResponse): string {
  return [show.venue, show.city, show.state, show.country]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join(', ') || 'Venue details not provided';
}

function accessMessage(status: number | null, resource: string): string {
  if (status === 401 || status === 403) return `${resource} could not be accessed because the request was denied.`;
  if (status === null) return `A network error prevented ${resource.toLowerCase()} from loading.`;
  if (status >= 500) return `${resource} could not be loaded because the service is unavailable.`;
  return `${resource} could not be loaded. Try refreshing this page.`;
}

function showLoadErrorMessage(status: number | null, hasShowId: boolean): string {
  if (!hasShowId) return 'A show identifier is missing from this page address.';
  if (status === 401 || status === 403) return 'Your account is not authorized to view this show.';
  if (status === 404) return 'This show could not be found.';
  if (status === null) return 'A network error prevented the show from loading. Check your connection and try again.';
  if (status >= 500) return 'The show service is temporarily unavailable. Try again shortly.';
  return 'The show could not be loaded. Try again.';
}

function availabilityMessage<T>(state: LoadState<T>, available: string): string {
  if (state.value !== null) return available;
  if (state.errorStatus === 401 || state.errorStatus === 403) return 'Access denied';
  if (state.errorStatus !== null) return 'Could not load';
  return 'Not available';
}

export default function ShowDetailsPage() {
  const { showId } = useParams<{ showId: string }>();
  const { user } = useAuth();
  const canViewResults = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const [show, setShow] = useState<ShowResponse | null>(null);
  const [showErrorStatus, setShowErrorStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<LoadState<OperationsSummary>>(emptyLoadState);
  const [rings, setRings] = useState<LoadState<ShowRing[]>>(emptyLoadState);
  const [assignments, setAssignments] = useState<LoadState<JudgeAssignment[]>>(emptyLoadState);

  const loadShowData = useCallback(async (isCurrent: () => boolean = () => true) => {
    if (!showId) {
      setShowErrorStatus(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const [showResult, summaryResult, ringsResult, assignmentsResult] = await Promise.allSettled([
      showService.getShowById(showId),
      api.get<OperationsSummary>(`/shows/${showId}/operations-summary`).then((response) => response.data),
      api.get<ShowRing[]>(`/shows/${showId}/rings`).then((response) => response.data),
      api.get<JudgeAssignment[]>(`/shows/${showId}/judge-assignments`).then((response) => response.data),
    ]);

    if (!isCurrent()) return;

    if (showResult.status === 'fulfilled') {
      setShow(showResult.value);
      setShowErrorStatus(null);
    } else {
      setShow(null);
      setShowErrorStatus(responseStatus(showResult.reason));
    }

    setSummary(summaryResult.status === 'fulfilled'
      ? { value: summaryResult.value, errorStatus: null }
      : { value: null, errorStatus: responseStatus(summaryResult.reason) });
    setRings(ringsResult.status === 'fulfilled'
      ? { value: ringsResult.value, errorStatus: null }
      : { value: null, errorStatus: responseStatus(ringsResult.reason) });
    setAssignments(assignmentsResult.status === 'fulfilled'
      ? { value: assignmentsResult.value, errorStatus: null }
      : { value: null, errorStatus: responseStatus(assignmentsResult.reason) });
    setLoading(false);
  }, [showId]);

  useEffect(() => {
    let current = true;
    void loadShowData(() => current);
    return () => { current = false; };
  }, [loadShowData]);

  const assignmentsByRing = useMemo(() => {
    const grouped = new Map<string, JudgeAssignment[]>();
    for (const assignment of assignments.value ?? []) {
      const ringAssignments = grouped.get(assignment.ringId) ?? [];
      ringAssignments.push(assignment);
      grouped.set(assignment.ringId, ringAssignments);
    }
    return grouped;
  }, [assignments.value]);

  if (loading && !show && showErrorStatus === null && showId) {
    return (
      <section aria-label="Loading show operations" className="mx-auto w-full max-w-7xl p-4 sm:p-6" aria-busy="true">
        <p className="flex min-h-48 items-center justify-center text-[var(--color-text-secondary)]" role="status">
          Loading show operations…
        </p>
      </section>
    );
  }

  if (showErrorStatus !== null || !show) {
    return (
      <section aria-labelledby="show-load-error-title" className="mx-auto w-full max-w-7xl p-4 sm:p-6">
        <Section padding={5}>
          <section className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <section>
              <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">Show workspace</p>
              <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]" id="show-load-error-title">Show details unavailable</h1>
              <p className="mt-2 max-w-2xl text-[var(--color-text-secondary)]">
                {showLoadErrorMessage(showErrorStatus, Boolean(showId))}
              </p>
            </section>
            <section className="flex flex-wrap gap-2">
              <Button
                label="Retry loading show"
                variant="primary"
                icon={<Icon icon={RefreshCw} size="sm" />}
                isLoading={loading}
                isDisabled={!showId}
                onClick={() => { void loadShowData(); }}
              />
              <Button
                label="Return to dashboard"
                variant="secondary"
                href="/dashboard"
                icon={<Icon icon={ArrowRight} size="sm" />}
              />
            </section>
          </section>
        </Section>
      </section>
    );
  }

  const address = locationLabel(show);
  const entryCount = summary.value?.registrations.total ?? show.currentEntries ?? null;
  const ringCount = rings.value?.length ?? summary.value?.ringsTotal ?? null;
  const assignmentCount = assignments.value?.length ?? summary.value?.judgeAssignmentsTotal ?? null;
  const awardCount = summary.value?.recordedAwardsTotal ?? null;
  const statusText = displayEnum(show.status);
  const venueText = [show.venue, show.city, show.state, show.country]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join(', ');

  return (
    <section aria-labelledby="show-operations-title" className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:space-y-7 sm:p-6 lg:p-8">
      <header className="border-b border-[var(--color-border)] pb-5 sm:pb-7">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm">
          <Link className="rounded-sm text-[var(--color-text-secondary)] underline-offset-4 hover:text-[var(--color-accent)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]" to="/dashboard">
            Shows
          </Link>
          <span aria-hidden="true" className="mx-2 text-[var(--color-text-secondary)]">/</span>
          <span aria-current="page" className="text-[var(--color-text-primary)]">Overview</span>
        </nav>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
          <section className="min-w-0">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">Show operations</p>
            <h1 className="break-words text-3xl font-semibold leading-tight text-[var(--color-text-primary)] sm:text-4xl" id="show-operations-title">
              {show.showName}
            </h1>
            <p className="mt-3 flex items-start gap-2 text-[var(--color-text-secondary)]">
              <Icon icon={MapPin} size="sm" />
              <span>{address}</span>
            </p>
          </section>

          <section className="flex flex-col gap-3 border-l-2 border-[var(--color-warning)] pl-4">
            <Badge label={statusText} variant={statusVariant(show.status)} />
            <p className="flex items-center gap-2 text-sm text-[var(--color-text-primary)]">
              <Icon icon={CalendarDays} size="sm" />
              <span>{formatDate(show.showDate)}</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
              <Icon icon={Landmark} size="sm" />
              <span>{displayEnum(show.showType)}</span>
            </p>
          </section>
        </section>
      </header>

      <section aria-labelledby="operations-summary-title" className="space-y-3">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <section>
            <h2 className="text-xl font-semibold text-[var(--color-text-primary)]" id="operations-summary-title">At a glance</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Current records for this show.</p>
          </section>
          <Button
            label="Refresh show data"
            variant="ghost"
            size="sm"
            isLoading={loading}
            icon={<Icon icon={RefreshCw} size="sm" />}
            onClick={() => { void loadShowData(); }}
          />
        </header>

        <section className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-border)] sm:grid-cols-4" aria-live="polite">
          <article className="bg-[var(--color-background-surface)] p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Icon icon={Ticket} size="sm" /> Entries</p>
            <p className="mt-3 text-2xl font-semibold tabular-nums text-[var(--color-text-primary)]">{entryCount ?? '—'}</p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{summary.value ? 'Registered entries' : 'Show record count'}</p>
          </article>
          <article className="bg-[var(--color-background-surface)] p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Icon icon={Landmark} size="sm" /> Rings</p>
            <p className="mt-3 text-2xl font-semibold tabular-nums text-[var(--color-text-primary)]">{ringCount ?? '—'}</p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{availabilityMessage(rings, 'Configured for this show')}</p>
          </article>
          <article className="bg-[var(--color-background-surface)] p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Icon icon={UsersRound} size="sm" /> Judge assignments</p>
            <p className="mt-3 text-2xl font-semibold tabular-nums text-[var(--color-text-primary)]">{assignmentCount ?? '—'}</p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{availabilityMessage(assignments, 'Recorded assignments')}</p>
          </article>
          <article className="bg-[var(--color-background-surface)] p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Icon icon={Trophy} size="sm" /> Award records</p>
            <p className="mt-3 text-2xl font-semibold tabular-nums text-[var(--color-text-primary)]">{awardCount ?? '—'}</p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{awardCount === null ? availabilityMessage(summary, 'Recorded decisions') : 'Recorded decisions'}</p>
          </article>
        </section>
        {summary.errorStatus !== null && (
          <p className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]" role="status">
            <Icon icon={CircleAlert} size="sm" /> {accessMessage(summary.errorStatus, 'Operations totals')}
          </p>
        )}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <Section padding={5}>
          <section aria-labelledby="rings-title">
            <header className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <section>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">Floor plan</p>
                <h2 className="mt-1 text-xl font-semibold text-[var(--color-text-primary)]" id="rings-title">Rings & assignments</h2>
              </section>
              {rings.value && <p className="text-sm text-[var(--color-text-secondary)]">{rings.value.length} {rings.value.length === 1 ? 'ring' : 'rings'} configured</p>}
            </header>

            {rings.errorStatus !== null ? (
              <p className="flex items-start gap-2 rounded-lg bg-[var(--color-background-muted)] p-4 text-sm text-[var(--color-text-secondary)]" role="status">
                <Icon icon={CircleAlert} size="sm" /> {accessMessage(rings.errorStatus, 'Ring configuration')}
              </p>
            ) : rings.value?.length === 0 ? (
              <p className="rounded-lg bg-[var(--color-background-muted)] p-4 text-sm text-[var(--color-text-secondary)]">
                No ring configuration has been recorded for this show.
              </p>
            ) : rings.value ? (
              <ul className="divide-y divide-[var(--color-border)]">
                {rings.value.map((ring) => {
                  const ringAssignments = assignmentsByRing.get(ring.id) ?? [];
                  return (
                    <li className="grid gap-3 py-4 sm:grid-cols-[minmax(7rem,0.55fr)_minmax(0,1fr)] sm:items-start" key={ring.id}>
                      <section>
                        <h3 className="font-semibold text-[var(--color-text-primary)]">Ring {ring.ringNumber}</h3>
                        <p className="mt-1 break-words text-sm text-[var(--color-text-secondary)]">{ring.label || 'No ring label'}</p>
                      </section>
                      <section aria-label={`Judge assignments for ring ${ring.ringNumber}`}>
                        {assignments.errorStatus !== null ? (
                          <p className="text-sm text-[var(--color-text-secondary)]">{accessMessage(assignments.errorStatus, 'Judge assignments')}</p>
                        ) : assignments.value === null ? (
                          <p className="text-sm text-[var(--color-text-secondary)]">Judge assignments are not available.</p>
                        ) : ringAssignments.length === 0 ? (
                          <p className="text-sm text-[var(--color-text-secondary)]">No judge assignments recorded.</p>
                        ) : (
                          <ul className="space-y-2">
                            {ringAssignments.map((assignment) => (
                              <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm" key={assignment.id}>
                                <span className="font-medium text-[var(--color-text-primary)]">{assignment.judgeName}</span>
                                <span className="text-[var(--color-text-secondary)]">
                                  {assignment.stage === 'FINAL' ? 'Final' : assignment.groupNumber ? `Group ${assignment.groupNumber}` : 'Group assignment'}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-[var(--color-text-secondary)]">Ring configuration is not available.</p>
            )}
          </section>
        </Section>

        <Section padding={5}>
          <section aria-labelledby="show-record-title">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">Show record</p>
            <h2 className="mb-4 mt-1 text-xl font-semibold text-[var(--color-text-primary)]" id="show-record-title">Schedule details</h2>
            <dl className="divide-y divide-[var(--color-border)]">
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-3">
                <dt className="text-sm text-[var(--color-text-secondary)]">Show date</dt>
                <dd className="text-right text-sm font-medium text-[var(--color-text-primary)]">{formatDate(show.showDate)}</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-3">
                <dt className="text-sm text-[var(--color-text-secondary)]">Entries close</dt>
                <dd className="text-right text-sm font-medium text-[var(--color-text-primary)]">{formatDate(show.closingDate)}</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-3">
                <dt className="text-sm text-[var(--color-text-secondary)]">Venue</dt>
                <dd className="break-words text-right text-sm font-medium text-[var(--color-text-primary)]">{venueText || 'Not provided'}</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-3">
                <dt className="text-sm text-[var(--color-text-secondary)]">Entry fee</dt>
                <dd className="text-right text-sm font-medium text-[var(--color-text-primary)]">{typeof show.entryFee === 'number' ? show.entryFee.toLocaleString() : 'Not provided'}</dd>
              </div>
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-3">
                <dt className="text-sm text-[var(--color-text-secondary)]">Entry limit</dt>
                <dd className="text-right text-sm font-medium text-[var(--color-text-primary)]">{typeof show.maxEntries === 'number' ? show.maxEntries.toLocaleString() : 'No limit recorded'}</dd>
              </div>
            </dl>
            {show.notes && (
              <section className="mt-4 border-t border-[var(--color-border)] pt-4">
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Show notes</h3>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[var(--color-text-secondary)]">{show.notes}</p>
              </section>
            )}
          </section>
        </Section>
      </section>

      <section aria-labelledby="workspaces-title" className="space-y-3">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">Continue working</p>
          <h2 className="mt-1 text-xl font-semibold text-[var(--color-text-primary)]" id="workspaces-title">Show workspaces</h2>
        </header>
        <ul className="grid gap-3 md:grid-cols-2">
          <li>
            <Link
              className="group flex min-h-28 items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-surface)] p-5 text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              to={`/show/${show.id}/dogs`}
            >
              <span className="flex min-w-0 items-start gap-4">
                <Icon icon={Ticket} size="md" />
                <span>
                  <span className="block font-semibold">Entries</span>
                  <span className="mt-1 block text-sm text-[var(--color-text-secondary)]">Review and manage registered exhibits.</span>
                  {entryCount !== null && <span className="mt-2 block font-mono text-xs text-[var(--color-text-secondary)]">{entryCount.toLocaleString()} recorded</span>}
                </span>
              </span>
              <Icon icon={ArrowRight} size="sm" />
            </Link>
          </li>
          <li>
            <Link
              className="group flex min-h-28 items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-surface)] p-5 text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              to={`/show/${show.id}/awards`}
            >
              <span className="flex min-w-0 items-start gap-4">
                <Icon icon={Trophy} size="md" />
                <span>
                  <span className="block font-semibold">Judging</span>
                  <span className="mt-1 block text-sm text-[var(--color-text-secondary)]">Record judge-selected outcomes for this show.</span>
                  {awardCount !== null && <span className="mt-2 block font-mono text-xs text-[var(--color-text-secondary)]">{awardCount.toLocaleString()} award records</span>}
                </span>
              </span>
              <Icon icon={ArrowRight} size="sm" />
            </Link>
          </li>
          {canViewResults && (
            <li>
              <Link
                className="group flex min-h-28 items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-surface)] p-5 text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                to={`/show/${show.id}/results`}
              >
                <span className="flex min-w-0 items-start gap-4">
                  <Icon icon={ClipboardList} size="md" />
                  <span>
                    <span className="block font-semibold">Results</span>
                    <span className="mt-1 block text-sm text-[var(--color-text-secondary)]">Review recorded outcomes; all results remain provisional.</span>
                    {awardCount !== null && <span className="mt-2 block font-mono text-xs text-[var(--color-text-secondary)]">{awardCount.toLocaleString()} award records</span>}
                  </span>
                </span>
                <Icon icon={ArrowRight} size="sm" />
              </Link>
            </li>
          )}
        </ul>
      </section>

      <Section variant="muted" padding={4}>
        <aside className="flex items-start gap-3" aria-labelledby="rules-notice-title">
          <Icon icon={Clock3} size="sm" />
          <section>
            <h2 className="font-semibold text-[var(--color-text-primary)]" id="rules-notice-title">Competition schedule</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Official class eligibility and award progression are not shown as confirmed for this show. Use the approved show schedule for those decisions; this workspace does not infer competition rules.
            </p>
          </section>
        </aside>
      </Section>
    </section>
  );
}

