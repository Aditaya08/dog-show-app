import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { TextInput } from '@astryxdesign/core/TextInput';
import { registrationService } from '../../services/registrationService';
import type { AwardType, ExhibitRecord } from '../AwardJudgingPage';

interface Suggestion {
  exhibitNumber: string;
  dogName: string;
  ownerName?: string | null;
}

interface Props {
  awardType: AwardType;
  awardLabel: string;
  breedName: string;
  showId: string;
  currentAward: ExhibitRecord | null;
  canRecord: boolean;
  onRecord: (exhibit: ExhibitRecord) => Promise<void>;
  onRemove: () => Promise<void>;
}

function errorMessage(error: unknown) {
  const data = (error as { response?: { data?: { message?: string; error?: string } } })?.response?.data;
  return data?.message || data?.error || 'The exhibit could not be verified. Check the number and try again.';
}

export default function AwardEntry(props: Props) {
  // A selection belongs to one show/breed; reset it in the same render as a scope change.
  return <AwardEntryForm key={JSON.stringify([props.showId, props.breedName])} {...props} />;
}

function AwardEntryForm({ awardType, awardLabel, breedName, showId, currentAward, canRecord, onRecord, onRemove }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [selected, setSelected] = useState<ExhibitRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [searchError, setSearchError] = useState('');
  const [status, setStatus] = useState('');
  const sequence = useRef(0);
  const validationRequest = useRef<object | null>(null);

  useLayoutEffect(() => () => { validationRequest.current = null; }, []);

  const changeQuery = (value: string) => {
    // Invalidate synchronously, before a pending response can settle or React re-renders.
    if (validationRequest.current) {
      validationRequest.current = null;
      setBusy(false);
    }
    sequence.current++;
    setQuery(value); setSelected(null); setSuggestions([]);
    setError(''); setSearchError(''); setStatus('');
  };

  useEffect(() => {
    if (!isEditing || query.trim().length === 0 || !showId) {
      setSuggestions([]);
      return;
    }
    let active = true;
    const requestNumber = ++sequence.current;
    const timer = window.setTimeout(() => {
      setSearchError('');
      registrationService.searchRegistrations(showId, breedName, query.trim())
        .then((matches) => { if (active && sequence.current === requestNumber) setSuggestions(matches || []); })
        .catch(() => {
          if (active && sequence.current === requestNumber) {
            setSuggestions([]);
            setSearchError('Exhibit search is unavailable. You can still validate the entered number.');
          }
        });
    }, 180);
    return () => { active = false; window.clearTimeout(timer); };
  }, [breedName, isEditing, query, showId]);

  const beginEditing = () => {
    changeQuery(''); setIsEditing(true);
  };

  const validate = async (exhibitNumber: string) => {
    // Suggestion clicks bind the input to the exact exhibit being validated.
    changeQuery(exhibitNumber);
    const request = {};
    validationRequest.current = request;
    setBusy(true); setError(''); setSearchError(''); setStatus(''); setSuggestions([]);
    try {
      const exhibit = await registrationService.validateExhibitNumber(showId, breedName, exhibitNumber);
      if (validationRequest.current !== request) return;
      setSelected(exhibit);
      setQuery(exhibit.exhibitNumber);
      setStatus(`${exhibit.exhibitNumber} verified for ${breedName}.`);
    } catch (validationError) {
      if (validationRequest.current !== request) return;
      setSelected(null); setError(errorMessage(validationError));
    } finally {
      if (validationRequest.current === request) {
        validationRequest.current = null;
        setBusy(false);
      }
    }
  };

  const record = async () => {
    if (!selected || !canRecord) return;
    setBusy(true); setError('');
    try {
      await onRecord(selected);
      setIsEditing(false); setSelected(null); setQuery(''); setStatus(`${awardType} recorded.`);
    } catch (saveError) { setError(errorMessage(saveError)); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!window.confirm(`Remove the recorded ${awardType} decision?`)) return;
    setBusy(true); setError('');
    try { await onRemove(); setStatus(`${awardType} decision removed.`); }
    catch (removeError) { setError(errorMessage(removeError)); }
    finally { setBusy(false); }
  };

  return (
    <section aria-label={`${awardType} award field`} className="h-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background-surface)] p-3 sm:p-4">
      <header className="mb-3 flex items-start justify-between gap-2">
        <section><Heading level={5} className="text-sm font-semibold text-[var(--color-text-accent)]">{awardType}</Heading><p className="text-xs text-[var(--color-text-secondary)]">{awardLabel}</p></section>
        {currentAward && !isEditing && <Badge label="Recorded" variant="success" />}
      </header>

      {currentAward && !isEditing && <section aria-label={`${awardType} recorded exhibit`} className="space-y-2">
        <p className="font-[var(--font-family-code)] text-sm font-semibold text-[var(--color-text-accent)]">{currentAward.exhibitNumber}</p>
        <p className="font-medium">{currentAward.dogName}</p>
        {currentAward.ownerName && <p className="text-sm text-[var(--color-text-secondary)]">{currentAward.ownerName}</p>}
        {canRecord && <section className="space-y-2 pt-1"><Button label="Remove decision" variant="destructive" size="md" isLoading={busy} onClick={() => void remove()} /><p className="text-xs text-[var(--color-text-secondary)]">To select a different exhibit, remove this decision first. The current API does not support atomic recipient replacement.</p></section>}
      </section>}

      {!currentAward && !isEditing && (canRecord
        ? <Button label={`Record ${awardType}`} variant="secondary" onClick={beginEditing} />
        : <p className="text-sm text-[var(--color-text-secondary)]">No decision recorded</p>)}

      {isEditing && <section aria-label={`Select an exhibit for ${awardType}`} className="space-y-3">
        <TextInput label={`Exhibit number for ${awardType}`} type="search" value={query} onChange={(value) => changeQuery(value.toUpperCase())} description={`Search entries for ${breedName}.`} hasAutoFocus size="md" />
        {suggestions.length > 0 && <ul aria-label={`Matching exhibits for ${breedName}`} className="max-h-48 divide-y divide-[var(--color-border)] overflow-y-auto rounded-md border border-[var(--color-border)]">
          {suggestions.map((suggestion) => <li key={suggestion.exhibitNumber}><button type="button" onClick={() => void validate(suggestion.exhibitNumber)} className="min-h-11 w-full px-3 py-2 text-left hover:bg-[var(--color-background-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--color-accent)]">
            <strong className="block font-[var(--font-family-code)] text-sm font-semibold text-[var(--color-text-accent)]">{suggestion.exhibitNumber}</strong><strong className="block text-sm font-normal">{suggestion.dogName}</strong>{suggestion.ownerName && <small className="block text-xs text-[var(--color-text-secondary)]">{suggestion.ownerName}</small>}
          </button></li>)}
        </ul>}
        {query.trim() && !selected && <Button label="Validate entered exhibit" variant="secondary" size="md" isDisabled={busy} onClick={() => void validate(query.trim())} />}
        {searchError && <p role="status" aria-live="polite" className="text-sm text-[var(--color-text-secondary)]">{searchError}</p>}
        {busy && <p role="status" aria-live="polite" className="text-sm text-[var(--color-text-secondary)]">Verifying or saving…</p>}
        {selected && <section aria-label="Verified exhibit selection" className="rounded-md border border-[var(--color-border)] px-3 py-2"><p className="font-[var(--font-family-code)] text-sm font-semibold text-[var(--color-text-accent)]">{selected.exhibitNumber}</p><p className="text-sm font-medium">{selected.dogName}</p>{selected.ownerName && <p className="text-xs text-[var(--color-text-secondary)]">{selected.ownerName}</p>}</section>}
        {error && <p role="alert" className="text-sm text-[var(--color-text-primary)]">{error}</p>}
        {status && <p role="status" aria-live="polite" className="text-sm text-[var(--color-text-secondary)]">{status}</p>}
        <section className="flex flex-wrap gap-2"><Button label={`Record ${awardType}`} variant="primary" size="md" isDisabled={!selected || !canRecord || busy} isLoading={busy} onClick={() => void record()} /><Button label="Cancel" variant="ghost" size="md" isDisabled={busy} onClick={() => { changeQuery(''); setIsEditing(false); }} /></section>
      </section>}
      {!isEditing && error && <p role="alert" className="mt-3 text-sm text-[var(--color-text-primary)]">{error}</p>}
      {!canRecord && !currentAward && <p className="mt-2 text-xs text-[var(--color-text-secondary)]">Recording requires Admin or Super Admin access.</p>}
    </section>
  );
}
