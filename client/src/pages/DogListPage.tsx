import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Table, proportional } from '@astryxdesign/core/Table';
import { Search, Plus, Pencil, Trash2, X, RotateCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { breedService } from '../services/breedService';
import { registrationService } from '../services/registrationService';
import { showService } from '../services/showService';

type Registration = Record<string, any>;

interface DogRecord extends Record<string, unknown> {
  id: string;
  exhibitNumber: string;
  dogName: string;
  breed: string;
  ownerName: string;
  gender: string;
  dateOfBirth: string;
  ageInMonths: number | null;
  breedGroup: number | null;
  ageClass: string;
  status: string;
  color: string;
  ownerPhone: string;
  ownerEmail: string;
  ownerAddress: string;
  breederName: string;
  sireName: string;
  damName: string;
}

interface DogFormValues {
  dogName: string;
  breed: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE';
  ownerName: string;
  ownerAddress: string;
  ownerPhone: string;
  ownerEmail: string;
  color: string;
  breederName: string;
  sireName: string;
  damName: string;
}

const emptyForm: DogFormValues = {
  dogName: '', breed: '', dateOfBirth: '', gender: 'MALE', ownerName: '',
  ownerAddress: '', ownerPhone: '', ownerEmail: '', color: '', breederName: '', sireName: '', damName: '',
};

function toRecord(registration: Registration): DogRecord {
  const dog = registration.dog ?? {};
  return {
    id: String(registration.id ?? ''),
    exhibitNumber: String(registration.exhibitNumber ?? ''),
    dogName: String(dog.dogName ?? ''),
    breed: String(registration.breed?.name ?? dog.breedName ?? ''),
    ownerName: String(dog.ownerName ?? ''),
    gender: String(dog.gender ?? ''),
    dateOfBirth: dog.dateOfBirth ? String(dog.dateOfBirth) : '',
    ageInMonths: Number.isFinite(registration.ageInMonths) ? registration.ageInMonths : null,
    breedGroup: Number.isFinite(registration.breedGroup) ? registration.breedGroup : null,
    ageClass: String(registration.ageClass ?? ''),
    status: String(registration.status ?? ''),
    color: String(dog.color ?? ''),
    ownerPhone: String(dog.ownerPhone ?? ''),
    ownerEmail: String(dog.ownerEmail ?? ''),
    ownerAddress: String(dog.ownerAddress ?? ''),
    breederName: String(dog.breederName ?? ''),
    sireName: String(dog.sireName ?? ''),
    damName: String(dog.damName ?? ''),
  };
}

function toForm(record?: DogRecord | null): DogFormValues {
  if (!record) return { ...emptyForm };
  return {
    dogName: record.dogName,
    breed: record.breed,
    dateOfBirth: record.dateOfBirth.slice(0, 10),
    gender: record.gender.toUpperCase() === 'FEMALE' ? 'FEMALE' : 'MALE',
    ownerName: record.ownerName,
    ownerAddress: record.ownerAddress,
    ownerPhone: record.ownerPhone,
    ownerEmail: record.ownerEmail,
    color: record.color,
    breederName: record.breederName,
    sireName: record.sireName,
    damName: record.damName,
  };
}

function formatDate(value: string) {
  if (!value) return 'Not recorded';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Not recorded'
    : new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function getErrorMessage(error: any, fallback: string) {
  return error?.response?.data?.error ?? error?.response?.data?.message ?? fallback;
}

export default function DogListPage() {
  const { showId } = useParams<{ showId: string }>();
  const { user } = useAuth();
  const canManageRecords = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const [records, setRecords] = useState<DogRecord[]>([]);
  const [breeds, setBreeds] = useState<string[]>([]);
  const [show, setShow] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [breedFilter, setBreedFilter] = useState('');
  const [sexFilter, setSexFilter] = useState('ALL');
  const [editingRecord, setEditingRecord] = useState<DogRecord | null>(null);
  const [formValues, setFormValues] = useState<DogFormValues>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);

  const loadData = useCallback(async () => {
    if (!showId) {
      setLoadError('This show could not be identified. Return to the show list and open it again.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError('');
    try {
      const [showData, breedData, registrations] = await Promise.all([
        showService.getShowById(showId),
        breedService.getAllBreeds(),
        registrationService.getRegistrationsByShow(showId),
      ]);
      setShow(showData);
      setBreeds(Array.isArray(breedData) ? breedData.map((breed: any) => String(breed.name ?? breed)).filter(Boolean) : []);
      setRecords(Array.isArray(registrations) ? registrations.map(toRecord) : []);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'The show roster could not be loaded. Check your connection and try again.'));
    } finally {
      setLoading(false);
    }
  }, [showId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredRecords = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return records.filter((record) => {
      const matchesQuery = !needle || [record.dogName, record.ownerName, record.breed, record.exhibitNumber]
        .some((value) => String(value).toLocaleLowerCase().includes(needle));
      const matchesBreed = !breedFilter || record.breed === breedFilter;
      const matchesSex = sexFilter === 'ALL' || record.gender.toUpperCase() === sexFilter;
      return matchesQuery && matchesBreed && matchesSex;
    });
  }, [breedFilter, query, records, sexFilter]);

  const openCreateForm = () => {
    setEditingRecord(null);
    setFormValues(toForm());
    setFormError('');
    requestAnimationFrame(() => dialogRef.current?.showModal());
  };

  const openEditForm = (record: DogRecord) => {
    setEditingRecord(record);
    setFormValues(toForm(record));
    setFormError('');
    requestAnimationFrame(() => dialogRef.current?.showModal());
  };

  const closeForm = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    setEditingRecord(null);
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!showId) return;
    setSaving(true);
    setFormError('');
    try {
      if (editingRecord) {
        await registrationService.updateRegistration(editingRecord.id, formValues);
        toast.success('Show entry updated');
      } else {
        await registrationService.createRegistration(showId, formValues);
        toast.success('Dog entered in this show');
      }
      closeForm();
      await loadData();
    } catch (error) {
      const message = getErrorMessage(error, 'The show entry could not be saved.');
      setFormError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record: DogRecord) => {
    if (!window.confirm(`Remove ${record.dogName || 'this dog'} from this show?`)) return;
    try {
      await registrationService.deleteRegistration(record.id);
      setRecords((current) => current.filter((item) => item.id !== record.id));
      toast.success('Show entry removed');
    } catch (error) {
      toast.error(getErrorMessage(error, 'This show entry could not be removed.'));
    }
  };

  const updateFormField = <K extends keyof DogFormValues>(field: K, value: DogFormValues[K]) => {
    setFormValues((current) => ({ ...current, [field]: value }));
  };

  const columns = [
    {
      key: 'exhibitNumber', header: 'Exhibit', width: proportional(0.8, { minWidth: 110 }),
      renderCell: (record: DogRecord) => <code className="font-['Geist_Mono'] text-sm font-semibold text-[var(--color-text-accent)]">{record.exhibitNumber || 'Unassigned'}</code>,
    },
    {
      key: 'dogName', header: 'Dog & owner', width: proportional(1.5, { minWidth: 180 }),
      renderCell: (record: DogRecord) => (
        <section className="block min-w-0">
          <strong className="block truncate text-gray-900">{record.dogName || 'Name not recorded'}</strong>
          <small className="block truncate text-gray-600">{record.ownerName || 'Owner not recorded'}</small>
        </section>
      ),
    },
    { key: 'breed', header: 'Breed', width: proportional(1.1, { minWidth: 140 }) },
    {
      key: 'gender', header: 'Sex', width: proportional(0.65, { minWidth: 76 }),
      renderCell: (record: DogRecord) => record.gender ? record.gender.toLocaleLowerCase() === 'female' ? 'Female' : 'Male' : 'Not recorded',
    },
    {
      key: 'dateOfBirth', header: 'Date of birth', width: proportional(0.9, { minWidth: 112 }),
      renderCell: (record: DogRecord) => formatDate(record.dateOfBirth),
    },
    {
      key: 'recordedClass', header: 'Recorded class', width: proportional(0.85, { minWidth: 115 }),
      renderCell: (record: DogRecord) => record.ageClass ? <code className="font-['Geist_Mono'] text-sm">{record.ageClass}</code> : 'Unconfigured',
    },
    {
      key: 'groupAndAge', header: 'Group · age', width: proportional(0.85, { minWidth: 112 }),
      renderCell: (record: DogRecord) => (
        <section>{record.breedGroup == null ? 'Group unconfigured' : `Group ${record.breedGroup}`}<small className="block text-gray-600">{record.ageInMonths == null ? 'Age unavailable' : `${record.ageInMonths} months`}</small></section>
      ),
    },
    {
      key: 'status', header: 'Entry status', width: proportional(0.8, { minWidth: 110 }),
      renderCell: (record: DogRecord) => record.status ? <code className="font-['Geist_Mono'] text-xs">{record.status}</code> : 'Not recorded',
    },
    {
      key: 'actions', header: 'Record actions', width: proportional(0.9, { minWidth: 140 }),
      renderCell: (record: DogRecord) => canManageRecords ? (
        <section className="flex items-center gap-2">
          <Button label="Edit" variant="ghost" size="sm" icon={<Pencil aria-hidden="true" size={16} />} onClick={() => openEditForm(record)} />
          <Button label="Remove" variant="ghost" size="sm" icon={<Trash2 aria-hidden="true" size={16} />} onClick={() => void handleDelete(record)} />
        </section>
      ) : <p className="text-gray-500">View only</p>,
    },
  ];

  const maleCount = records.filter((record) => record.gender.toUpperCase() === 'MALE').length;
  const femaleCount = records.filter((record) => record.gender.toUpperCase() === 'FEMALE').length;

  return (
    <section aria-label="Dog show entries" className="min-h-screen bg-[var(--color-background-body)] text-[var(--color-text-primary)]">
      <header className="border-b border-gray-300 bg-gray-50">
        <section className="mx-auto flex max-w-screen-2xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-10">
          <section>
            <Link to={`/show/${showId}`} className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--color-text-accent)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]">
              <b aria-hidden="true" className="mr-2 font-normal">←</b> Show overview
            </Link>
            <p className="font-['Geist_Mono'] text-xs uppercase tracking-widest text-gold-700">Cynora <b aria-hidden="true" className="font-normal">/</b> show entries</p>
            <Heading level={1} type="display-2" className="mt-1 text-[var(--color-text-accent)]">Show entries</Heading>
            <p className="mt-1 text-sm text-gray-600">{show?.showName || 'Show roster'}{show?.showDate ? ` · ${formatDate(show.showDate)}` : ''}</p>
          </section>
          <Button label="Add an entry" variant="primary" size="md" icon={<Plus aria-hidden="true" size={18} />} onClick={openCreateForm} />
        </section>
      </header>

      <section className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <section aria-label="Roster overview" className="mb-6 flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-gray-300 pb-5">
          <p className="flex items-center gap-2"><Badge label={records.length} variant="neutral" /> <small className="text-sm text-gray-600">entries</small></p>
          <p className="text-sm"><strong className="font-['Geist_Mono'] text-[var(--color-text-accent)]">{maleCount}</strong><small className="ml-2 text-gray-600">male</small></p>
          <p className="text-sm"><strong className="font-['Geist_Mono'] text-[var(--color-text-accent)]">{femaleCount}</strong><small className="ml-2 text-gray-600">female</small></p>
          <p className="ml-auto text-xs text-gray-600">Stored age, class, and group values are not eligibility decisions.</p>
        </section>

        <section aria-labelledby="roster-heading">
          <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <section>
              <Heading level={2} id="roster-heading" className="text-[var(--color-text-accent)]">Show roster</Heading>
              <p className="mt-1 text-sm text-gray-600">{filteredRecords.length} of {records.length} entries</p>
            </section>
            <section role="search" className="grid w-full gap-3 sm:max-w-2xl sm:grid-cols-2 lg:grid-cols-3">
              <label className="relative block">
                <small className="sr-only">Search dog, owner, breed, or exhibit number</small>
                <Search aria-hidden="true" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the roster" className="min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] py-2 pl-10 pr-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
              </label>
              <label>
                <small className="sr-only">Filter by breed</small>
                <select value={breedFilter} onChange={(event) => setBreedFilter(event.target.value)} className="min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]">
                  <option value="">All breeds</option>
                  {breeds.map((breed) => <option key={breed} value={breed}>{breed}</option>)}
                </select>
              </label>
              <label>
                <small className="sr-only">Filter by sex</small>
                <select value={sexFilter} onChange={(event) => setSexFilter(event.target.value)} className="min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]">
                  <option value="ALL">All sex</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                </select>
              </label>
            </section>
          </header>

          <aside className="mb-4 border-l-2 border-gold-600 bg-gold-50 px-4 py-3 text-sm text-gray-700" role="note">
            <strong className="font-semibold text-[var(--color-text-accent)]">Class data is provisional.</strong> Age, class, and group values are stored entries only, not verified against the official show schedule, and are not authoritative for eligibility.
          </aside>

          {loading ? (
            <p className="py-12 text-center text-sm text-gray-600" role="status">Loading show records…</p>
          ) : loadError ? (
              <section className="border-y border-gray-300 py-10 text-center" role="alert">
              <Heading level={3} className="text-[var(--color-text-accent)]">Roster unavailable</Heading>
              <p className="mx-auto mt-2 max-w-xl text-sm text-gray-600">{loadError}</p>
              <Button label="Try again" variant="secondary" size="sm" icon={<RotateCw aria-hidden="true" size={16} />} onClick={() => void loadData()} />
            </section>
          ) : filteredRecords.length === 0 ? (
            <section className="border-y border-gray-300 py-12 text-center">
              <Heading level={3} className="text-[var(--color-text-accent)]">{records.length ? 'No matching entries' : 'No entries yet'}</Heading>
              <p className="mt-2 text-sm text-gray-600">{records.length ? 'Adjust the search or filters to see more of this roster.' : 'Add the first dog entry for this show to begin the roster.'}</p>
              {records.length === 0 && <Button label="Add the first entry" variant="secondary" size="sm" icon={<Plus aria-hidden="true" size={16} />} onClick={openCreateForm} />}
            </section>
          ) : (
            <>
              <section className="hidden overflow-x-auto border-y border-gray-300 xl:block" aria-label="Show roster table">
                <p className="sr-only xl:not-sr-only px-3 py-2 text-xs text-gray-600">Scroll horizontally to view all roster columns.</p>
                <Table data={filteredRecords} columns={columns} idKey="id" density="balanced" dividers="rows" hasHover textOverflow="truncate" emptyState={false} />
              </section>
              <ul className="divide-y divide-gray-300 border-y border-gray-300 xl:hidden" aria-label="Dog show roster">
                {filteredRecords.map((record) => (
                  <li key={record.id} className="py-4">
                    <article>
                      <header className="flex items-start justify-between gap-3">
                        <section className="min-w-0">
                          <Heading level={3} className="truncate text-[var(--color-text-accent)]">{record.dogName || 'Name not recorded'}</Heading>
                          <p className="mt-0.5 truncate text-sm text-gray-600">{record.breed || 'Breed not recorded'} <b aria-hidden="true" className="font-normal">·</b> {record.ownerName || 'Owner not recorded'}</p>
                        </section>
                        <code className="shrink-0 font-['Geist_Mono'] text-sm font-semibold text-[var(--color-text-accent)]">{record.exhibitNumber || 'Unassigned'}</code>
                      </header>
                      <dl className="mt-3 grid grid-cols-[minmax(6rem,auto)_1fr] gap-x-4 gap-y-2 text-sm">
                        <dt className="text-xs text-gray-500">Sex</dt><dd>{record.gender || 'Not recorded'}</dd>
                        <dt className="text-xs text-gray-500">Date of birth</dt><dd>{formatDate(record.dateOfBirth)}</dd>
                        <dt className="text-xs text-gray-500">Age at show</dt><dd>{record.ageInMonths == null ? 'Unavailable' : `${record.ageInMonths} months`}</dd>
                        <dt className="text-xs text-gray-500">Recorded class</dt><dd>{record.ageClass || 'Unconfigured'}</dd>
                        <dt className="text-xs text-gray-500">Group</dt><dd>{record.breedGroup == null ? 'Unconfigured' : record.breedGroup}</dd>
                        <dt className="text-xs text-gray-500">Entry status</dt><dd>{record.status || 'Not recorded'}</dd>
                      </dl>
                      {canManageRecords && (
                        <footer className="mt-3 flex gap-2">
                          <Button label="Edit record" variant="secondary" size="sm" icon={<Pencil aria-hidden="true" size={16} />} onClick={() => openEditForm(record)} />
                          <Button label="Remove entry" variant="ghost" size="sm" icon={<Trash2 aria-hidden="true" size={16} />} onClick={() => void handleDelete(record)} />
                        </footer>
                      )}
                    </article>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </section>

      <dialog ref={dialogRef} onClose={() => setEditingRecord(null)} aria-labelledby="dog-form-heading" className="max-h-screen w-full max-w-2xl overflow-y-auto rounded-lg border border-gray-300 bg-[var(--color-background-surface)] p-0 text-[var(--color-text-primary)] shadow-xl backdrop:bg-gray-900/40">
        <form onSubmit={(event) => void handleFormSubmit(event)} className="space-y-5 p-5 sm:p-7">
          <header className="flex items-start justify-between gap-4 border-b border-gray-300 pb-4">
            <section>
              <p className="font-['Geist_Mono'] text-xs uppercase tracking-widest text-gold-700">Cynora · show entries</p>
              <Heading level={2} id="dog-form-heading" className="mt-1 text-[var(--color-text-accent)]">{editingRecord ? 'Edit show entry' : 'Add a show entry'}</Heading>
              <p className="mt-1 text-sm text-gray-600">Exhibit numbers are assigned by the show system. Stored age and class values are provisional and do not verify eligibility.</p>
            </section>
            <Button label="Close form" variant="ghost" size="sm" icon={<X aria-hidden="true" size={18} />} onClick={closeForm} isDisabled={saving} />
          </header>
          <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
            <legend className="sr-only">Dog and exhibitor details</legend>
            <label className="text-sm font-medium">Dog name <b aria-hidden="true">*</b>
              <input required autoFocus name="dogName" value={formValues.dogName} onChange={(event) => updateFormField('dogName', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium">Breed <b aria-hidden="true">*</b>
              <select required name="breed" value={formValues.breed} onChange={(event) => updateFormField('breed', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]">
                <option value="">Choose a breed</option>
                {breeds.map((breed) => <option key={breed} value={breed}>{breed}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium">Date of birth <b aria-hidden="true">*</b>
              <input required type="date" name="dateOfBirth" value={formValues.dateOfBirth} onChange={(event) => updateFormField('dateOfBirth', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium">Sex <b aria-hidden="true">*</b>
              <select required name="gender" value={formValues.gender} onChange={(event) => updateFormField('gender', event.target.value as DogFormValues['gender'])} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]">
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </label>
            <label className="text-sm font-medium sm:col-span-2">Owner name <b aria-hidden="true">*</b>
              <input required name="ownerName" value={formValues.ownerName} onChange={(event) => updateFormField('ownerName', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium">Owner phone <small className="font-normal text-gray-500">Optional</small>
              <input type="tel" name="ownerPhone" value={formValues.ownerPhone} onChange={(event) => updateFormField('ownerPhone', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium">Owner email <small className="font-normal text-gray-500">Optional</small>
              <input type="email" name="ownerEmail" value={formValues.ownerEmail} onChange={(event) => updateFormField('ownerEmail', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium">Coat color <small className="font-normal text-gray-500">Optional</small>
              <input name="color" value={formValues.color} onChange={(event) => updateFormField('color', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium">Breeder <small className="font-normal text-gray-500">Optional</small>
              <input name="breederName" value={formValues.breederName} onChange={(event) => updateFormField('breederName', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium">Sire <small className="font-normal text-gray-500">Optional</small>
              <input name="sireName" value={formValues.sireName} onChange={(event) => updateFormField('sireName', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium">Dam <small className="font-normal text-gray-500">Optional</small>
              <input name="damName" value={formValues.damName} onChange={(event) => updateFormField('damName', event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
            <label className="text-sm font-medium sm:col-span-2">Owner address <small className="font-normal text-gray-500">Optional</small>
              <textarea rows={2} name="ownerAddress" value={formValues.ownerAddress} onChange={(event) => updateFormField('ownerAddress', event.target.value)} className="mt-1 w-full rounded-md border border-gray-300 bg-[var(--color-background-surface)] px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-accent)]" />
            </label>
          </fieldset>
          {formError && <p className="rounded-md border border-[var(--color-border-error)] bg-[var(--color-error-muted)] px-3 py-2 text-sm text-[var(--color-on-error-muted)]" role="alert">{formError}</p>}
          <footer className="flex flex-col-reverse justify-end gap-2 border-t border-gray-300 pt-4 sm:flex-row">
            <Button label="Cancel" variant="secondary" size="md" onClick={closeForm} isDisabled={saving} />
            <Button label={saving ? 'Saving…' : editingRecord ? 'Save show entry' : 'Create show entry'} type="submit" variant="primary" size="md" isLoading={saving} />
          </footer>
        </form>
      </dialog>
    </section>
  );
}

