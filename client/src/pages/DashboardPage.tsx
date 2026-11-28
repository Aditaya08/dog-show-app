import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Grid, GridSpan, Heading, HStack, Section, Text, VStack } from '@astryxdesign/core';
import HomeEntrance from '../components/HomeEntrance';
import { showService, type ShowResponse, type ShowStatus } from '../services/showService';

function statusLabel(status: ShowStatus) {
  const labels: Record<ShowStatus, string> = {
    UPCOMING: 'Upcoming',
    OPEN_FOR_ENTRIES: 'Open for entries',
    ONGOING: 'Ongoing',
    COMPLETED: 'Completed',
  };
  return labels[status];
}

function formatShowDate(value: string) {
  const dateOnly = value.match(/^(\d{4}-\d{2}-\d{2})(?:T00:00:00(?:\.000)?(?:Z|\+00:00))?$/);
  const date = dateOnly ? new Date(`${dateOnly[1]}T00:00:00`) : new Date(value);
  return new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

export default function DashboardPage() {
  const [shows, setShows] = useState<ShowResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    const loadShows = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const data = await showService.getAllShows();
        if (isCurrent) setShows(data);
      } catch (error) {
        console.error('Error loading shows:', error);
        if (isCurrent) setLoadError(true);
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    void loadShows();
    return () => { isCurrent = false; };
  }, [refreshKey]);

  return (
    <section className="min-h-screen px-4 pb-12 pt-4 sm:px-8 sm:pt-6 lg:px-12">
      <section className="mx-auto w-full max-w-7xl pt-4 sm:pt-8">
        <header className="mb-8 grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
          <VStack gap={3} className="max-w-2xl">
            <Heading level={1} className="text-4xl sm:text-5xl">Show calendar</Heading>
            <Text type="large" color="secondary">
              Browse shows and entry counts.
            </Text>
          </VStack>
          <HomeEntrance />
        </header>

        <section aria-labelledby="shows-heading">
          <header className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--color-border-emphasized)] pb-4">
            <Heading id="shows-heading" level={2} className="text-2xl">Shows</Heading>
            {!loading && !loadError && (
              <Text type="supporting" color="secondary">{shows.length} {shows.length === 1 ? 'show' : 'shows'}</Text>
            )}
          </header>

          {loading ? (
            <Section variant="transparent" paddingInline={0} paddingBlock={6} role="status">
              <Text type="body" color="secondary">Loading show calendar…</Text>
            </Section>
          ) : loadError ? (
            <Section variant="transparent" paddingInline={0} paddingBlock={6} role="alert">
              <HStack gap={4} wrap="wrap" vAlign="center" hAlign="between">
                <Text type="body">Could not load the show calendar.</Text>
                <Button label="Retry" variant="secondary" onClick={() => setRefreshKey(key => key + 1)} />
              </HStack>
            </Section>
          ) : shows.length === 0 ? (
            <Section variant="transparent" paddingInline={0} paddingBlock={6}>
              <VStack gap={2}>
                <Heading level={3}>No shows yet</Heading>
                <Text type="body" color="secondary">Added shows will appear here.</Text>
              </VStack>
            </Section>
          ) : (
            <>
              {/* At lg, shared 12-track grids align columns; below lg, full-width
                  date/show rows precede two equal metadata columns. */}
              <Grid columns={12} columnGap={2} className="hidden py-3 lg:grid" aria-hidden="true">
                <GridSpan className="col-span-2"><Text type="label" color="secondary">Date</Text></GridSpan>
                <GridSpan className="col-span-5"><Text type="label" color="secondary">Show / venue</Text></GridSpan>
                <GridSpan className="col-span-3"><Text type="label" color="secondary">Status</Text></GridSpan>
                <GridSpan className="col-span-2 text-end"><Text type="label" color="secondary">Entries</Text></GridSpan>
              </Grid>
              <ul className="m-0 list-none divide-y divide-[var(--color-border-emphasized)] p-0">
                {shows.map(show => (
                  <li key={show.id}>
                    <Link
                      to={`/show/${show.id}`}
                      className="group block py-4 outline-none transition-colors hover:bg-[var(--color-background-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                    >
                      <Grid columns={12} columnGap={2} rowGap={3} align="start">
                        <GridSpan className="col-span-12 min-w-0 lg:col-span-2">
                          <time dateTime={show.showDate} className="font-mono text-sm tabular-nums">
                            {formatShowDate(show.showDate)}
                          </time>
                        </GridSpan>
                        <GridSpan className="col-span-12 min-w-0 lg:col-span-5">
                          <VStack gap={1}>
                            <Heading level={3} className="break-words text-lg group-hover:underline">{show.showName}</Heading>
                            <Text type="supporting" color="secondary" className="block break-words">
                              {[show.venue, show.city].filter(Boolean).join(' · ') || 'Venue not provided'}
                            </Text>
                          </VStack>
                        </GridSpan>
                        <GridSpan className="col-span-6 min-w-0 lg:col-span-3">
                          <VStack gap={1}>
                            <Text type="label" color="secondary" className="lg:sr-only">Status</Text>
                            <Text textWrap="wrap">{statusLabel(show.status)}</Text>
                          </VStack>
                        </GridSpan>
                        <GridSpan className="col-span-6 min-w-0 text-end lg:col-span-2">
                          <VStack gap={1} hAlign="end">
                            <Text type="label" color="secondary" className="lg:sr-only">Entries</Text>
                            <Text type="code" color="secondary" hasTabularNumbers>{show.currentEntries}</Text>
                          </VStack>
                        </GridSpan>
                      </Grid>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </section>
    </section>
  );
}
