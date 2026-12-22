import { useEffect, useReducer, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import type { PreferenceDraft, ProfileOptions, ProfileResponse } from './types';
import { profileFormReducer } from './profileFormState';
import { validateProfile } from './validation';

const emptyDraft: PreferenceDraft = {
  goal: '',
  current_level: '',
  known_skills: [],
  weekly_hours: 5,
  format: '',
  language: '',
  budget: '',
};

const selectFields = [
  { name: 'goal', label: 'Learning goal', optionsKey: 'goals' },
  { name: 'current_level', label: 'Current level', optionsKey: 'levels' },
  { name: 'format', label: 'Preferred format', optionsKey: 'formats' },
  { name: 'language', label: 'Preferred language', optionsKey: 'languages' },
  { name: 'budget', label: 'Budget', optionsKey: 'budgets' },
] as const;

type SelectField = (typeof selectFields)[number]['name'];

function labelFor(value: string): string {
  const labels: Record<string, string> = {
    data_analyst: 'Data analyst',
    web_developer: 'Web developer',
    free_only: 'Free only',
    free_or_paid: 'Free or paid',
    en: 'English',
    hi: 'Hindi',
    html_css: 'HTML and CSS',
  };
  return labels[value] ?? value.replace(/_/g, ' ').replace(/^[a-z]/, (letter) => letter.toUpperCase());
}

export function ProfilePage() {
  const { getAccessToken } = useAuth();
  const [response, setResponse] = useState<ProfileResponse | null>(null);
  const [{ draft, saved }, dispatchForm] = useReducer(profileFormReducer, { draft: emptyDraft, saved: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const options: ProfileOptions | undefined = response?.options;

  useEffect(() => {
    let active = true;
    setLoadError(null);

    apiFetch<ProfileResponse>('/api/profile', getAccessToken)
      .then((result) => {
        if (!active) return;
        setResponse(result);
        const preferences = result.preferences;
        if (preferences) dispatchForm({
          type: 'edit',
          update: () => ({
            goal: preferences.goal,
            current_level: preferences.current_level,
            known_skills: preferences.known_skills,
            weekly_hours: preferences.weekly_hours,
            format: preferences.format,
            language: preferences.language,
            budget: preferences.budget,
          }),
        });
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load your profile.');
      });

    return () => { active = false; };
  }, [getAccessToken, reload]);

  const updateSelect = (field: SelectField, value: string) => {
    dispatchForm({ type: 'edit', update: (current) => ({ ...current, [field]: value }) });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!options) return;
    setSaveError(null);
    dispatchForm({ type: 'save-started' });
    const fieldErrors = validateProfile(draft, options);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setSaving(true);
    try {
      const result = await apiFetch<ProfileResponse>('/api/profile', getAccessToken, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      setResponse(result);
      const preferences = result.preferences;
      if (preferences) {
        dispatchForm({
          type: 'saved',
          draft: {
            goal: preferences.goal,
            current_level: preferences.current_level,
            known_skills: preferences.known_skills,
            weekly_hours: preferences.weekly_hours,
            format: preferences.format,
            language: preferences.language,
            budget: preferences.budget,
          },
        });
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (response === null && loadError === null) {
    return <p role="status" aria-live="polite" className="py-8 text-muted">Loading your profile…</p>;
  }

  if (response === null) {
    return (
      <section className="rounded-card border border-border bg-surface p-6" aria-labelledby="profile-load-error">
        <h1 id="profile-load-error" className="text-2xl font-bold">Could not load your profile</h1>
        <p role="alert" className="mt-2 text-sm text-danger">{loadError}</p>
        <button type="button" onClick={() => setReload((value) => value + 1)} className="mt-5 h-11 rounded-control bg-mint px-5 font-semibold focus-visible:ring-2 focus-visible:ring-focal">
          Try again
        </button>
      </section>
    );
  }

  const hasErrors = Object.keys(errors).length > 0;
  const skills = options?.skills_by_goal[draft.goal] ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Learning profile</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Set your learning direction</h1>
        <p className="max-w-2xl text-sm text-muted">Tell us what you want to learn so your recommendations fit your goals and time.</p>
      </header>

      <section className="rounded-card bg-focal p-5 text-surface sm:p-6" aria-label="Profile setup progress">
        <div className="flex items-center justify-between gap-4">
          <p className="font-semibold">Step 3 of 4</p>
          <p className="text-sm text-[#B4B8C2]">Learning profile</p>
        </div>
        <div role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={4} aria-valuenow={3} className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-3/4 rounded-full bg-mint" />
        </div>
      </section>

      {response.preferences === null ? (
        <p role="status" className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
          No saved profile yet. Complete the form to get started.
        </p>
      ) : null}

      {hasErrors ? (
        <div
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby="profile-error-title"
          className="rounded-card border border-danger bg-surface p-4 text-sm text-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-focal"
        >
          <h2 id="profile-error-title" className="font-semibold">There is a problem</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {Object.entries(errors).map(([field, message]) => (
              <li key={field}><a className="underline" href={`#profile-${field}`}>{message}</a></li>
            ))}
          </ul>
        </div>
      ) : null}

      {saveError ? <p role="alert" className="rounded-card border border-danger bg-surface p-4 text-sm text-danger">{saveError}</p> : null}
      {saved ? (
        <div role="status" aria-live="polite" className="rounded-card border border-border bg-surface p-4 text-sm font-semibold">
          Profile saved. Your recommendations are ready.
          <Link to="/recommendations" className="ml-2 underline focus-visible:ring-2 focus-visible:ring-focal">View recommendations</Link>
        </div>
      ) : null}

      <form noValidate onSubmit={submit} className="space-y-5 rounded-card border border-border bg-surface p-5 sm:p-8">
        {selectFields.map(({ name, label, optionsKey }) => (
          <div key={name}>
            <label htmlFor={`profile-${name}`} className="block text-sm font-semibold">{label}<span aria-hidden="true"> *</span></label>
            <select
              id={`profile-${name}`}
              name={name}
              value={draft[name]}
              onChange={(event) => updateSelect(name, event.target.value)}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `profile-${name}-error` : undefined}
              className="mt-2 h-12 w-full rounded-control border border-border bg-surface px-5 text-text focus-visible:ring-2 focus-visible:ring-focal"
            >
              <option value="">Choose {label.toLowerCase()}</option>
              {(options?.[optionsKey] ?? []).map((value) => <option key={value} value={value}>{labelFor(value)}</option>)}
            </select>
            {errors[name] ? <p id={`profile-${name}-error`} className="mt-2 text-sm text-danger">{errors[name]}</p> : null}
          </div>
        ))}

        <div>
          <label htmlFor="profile-weekly_hours" className="block text-sm font-semibold">Hours available each week <span aria-hidden="true">*</span></label>
          <input
            id="profile-weekly_hours"
            name="weekly_hours"
            type="number"
            min="1"
            max="40"
            step="1"
            value={Number.isNaN(draft.weekly_hours) ? '' : draft.weekly_hours}
            onChange={(event) => {
              const weeklyHours = event.target.value === '' ? Number.NaN : Number(event.target.value);
              dispatchForm({ type: 'edit', update: (current) => ({ ...current, weekly_hours: weeklyHours }) });
            }}
            aria-invalid={Boolean(errors.weekly_hours)}
            aria-describedby={errors.weekly_hours ? 'profile-weekly_hours-error' : undefined}
            className="mt-2 h-12 w-full rounded-control border border-border bg-surface px-5 text-text focus-visible:ring-2 focus-visible:ring-focal"
          />
          {errors.weekly_hours ? <p id="profile-weekly_hours-error" className="mt-2 text-sm text-danger">{errors.weekly_hours}</p> : null}
        </div>

        <fieldset
          id="profile-known_skills"
          tabIndex={-1}
          aria-invalid={Boolean(errors.known_skills)}
          aria-describedby={errors.known_skills ? 'profile-known_skills-error' : undefined}
          className="rounded-card border border-border p-4 focus-visible:ring-2 focus-visible:ring-focal"
        >
          <legend className="px-1 text-sm font-semibold">Skills you already know <span className="font-normal text-muted">(optional)</span></legend>
          {skills.length ? (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {skills.map((skill) => (
                <label key={skill} className="flex min-h-11 items-center gap-3 rounded-control border border-border px-4 py-2 text-sm">
                  <input
                    type="checkbox"
                    name="known_skills"
                    value={skill}
                    checked={draft.known_skills.includes(skill)}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      dispatchForm({
                        type: 'edit',
                        update: (current) => ({
                          ...current,
                          known_skills: checked
                            ? [...current.known_skills, skill]
                            : current.known_skills.filter((item) => item !== skill),
                        }),
                      });
                    }}
                    className="h-4 w-4 accent-[#101114] focus-visible:ring-2 focus-visible:ring-focal"
                  />
                  {labelFor(skill)}
                </label>
              ))}
            </div>
          ) : <p className="mt-2 text-sm text-muted">Choose a learning goal to see its skills.</p>}
          {draft.known_skills.filter((skill) => !skills.includes(skill)).length > 0 ? (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-danger">These skills are not available for this goal. Remove them to continue:</p>
              {draft.known_skills.filter((skill) => !skills.includes(skill)).map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => dispatchForm({
                    type: 'edit',
                    update: (current) => ({ ...current, known_skills: current.known_skills.filter((item) => item !== skill) }),
                  })}
                  className="min-h-11 rounded-control border border-border px-4 text-sm underline focus-visible:ring-2 focus-visible:ring-focal"
                >
                  Remove {labelFor(skill)}
                </button>
              ))}
            </div>
          ) : null}
          {errors.known_skills ? <p id="profile-known_skills-error" className="mt-2 text-sm text-danger">{errors.known_skills}</p> : null}
        </fieldset>

        <button type="submit" disabled={saving} className="h-12 w-full rounded-control bg-mint px-6 font-semibold text-text focus-visible:ring-2 focus-visible:ring-focal disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </div>
  );
}
