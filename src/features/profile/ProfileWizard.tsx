import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { apiFetch } from '../../lib/api';
import type { PreferenceDraft, ProfileOptions, ProfileResponse } from './types';
import { validateProfile } from './validation';
import { StepProgress } from '../../components/ui/Progress';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { SegmentedControl } from '../../components/ui/RadioGroup';
import { Textarea } from '../../components/ui/Input';

interface WizardDraft extends PreferenceDraft {
  name?: string;
  university?: string;
  degree?: string;
  semester?: string;
  skill_levels?: Record<string, string>;
  goals_text?: string;
  challenges_text?: string;
}

const goalOptions = [
  { value: 'data_analyst', label: 'Data Analyst', description: 'SQL, Python, Power BI, Excel' },
  { value: 'software_developer', label: 'Software Developer', description: 'Programming, Git, APIs, Databases' },
  { value: 'ai_ml_engineer', label: 'AI / ML Engineer', description: 'Python, Statistics, Model Basics' },
  { value: 'web_developer', label: 'Web Developer', description: 'HTML/CSS, JavaScript, React, Deploy' },
  { value: 'cybersecurity', label: 'Cybersecurity', description: 'Network Security, Threat Analysis' },
  { value: 'cloud_engineer', label: 'Cloud Engineer', description: 'AWS/Azure/GCP, Infrastructure' },
  { value: 'other', label: 'Other', description: 'Custom learning path' },
];

const skillsByGoal: Record<string, Array<{ value: string; label: string; description: string }>> = {
  data_analyst: [
    { value: 'excel', label: 'Excel & Spreadsheets', description: 'Pivot tables, formulas, charts' },
    { value: 'sql', label: 'SQL Queries', description: 'SELECT, JOINs, aggregations' },
    { value: 'python', label: 'Python Programming', description: 'Pandas, NumPy, data cleaning' },
    { value: 'visualization', label: 'Data Visualization', description: 'Matplotlib, Seaborn, storytelling' },
    { value: 'power_bi', label: 'Power BI', description: 'DAX, data modeling, dashboards' },
  ],
  software_developer: [
    { value: 'programming_fundamentals', label: 'Programming Fundamentals', description: 'Variables, loops, functions' },
    { value: 'data_structures', label: 'Data Structures & Algorithms', description: 'Arrays, trees, sorting' },
    { value: 'git', label: 'Git & Version Control', description: 'Branching, merging, collaboration' },
    { value: 'apis', label: 'API Development', description: 'REST, GraphQL, authentication' },
    { value: 'databases', label: 'Database Basics', description: 'SQL, NoSQL, normalization' },
  ],
  ai_ml_engineer: [
    { value: 'python_ml', label: 'Python for ML', description: 'NumPy, Pandas, Scikit-learn' },
    { value: 'statistics', label: 'Statistics & Probability', description: 'Distributions, hypothesis testing' },
    { value: 'ml_fundamentals', label: 'ML Fundamentals', description: 'Supervised/unsupervised learning' },
    { value: 'deep_learning', label: 'Deep Learning', description: 'Neural networks, TensorFlow/PyTorch' },
    { value: 'mlops', label: 'MLOps', description: 'Model deployment, monitoring' },
  ],
  web_developer: [
    { value: 'html_css', label: 'HTML & CSS', description: 'Semantic HTML, Flexbox, Grid' },
    { value: 'javascript', label: 'JavaScript', description: 'ES6+, async, DOM manipulation' },
    { value: 'react', label: 'React', description: 'Components, hooks, state management' },
    { value: 'backend', label: 'Backend Basics', description: 'Node.js, APIs, databases' },
    { value: 'deploy', label: 'Deployment', description: 'Vercel, Netlify, CI/CD' },
  ],
  cybersecurity: [
    { value: 'network_security', label: 'Network Security', description: 'Firewalls, IDS/IPS, VPNs' },
    { value: 'threat_analysis', label: 'Threat Analysis', description: 'Vulnerability assessment' },
    { value: 'cryptography', label: 'Cryptography', description: 'Encryption, hashing, PKI' },
    { value: 'incident_response', label: 'Incident Response', description: 'Forensics, recovery' },
    { value: 'compliance', label: 'Compliance & Governance', description: 'GDPR, SOC2, risk management' },
  ],
  cloud_engineer: [
    { value: 'cloud_fundamentals', label: 'Cloud Fundamentals', description: 'IaaS, PaaS, SaaS models' },
    { value: 'aws', label: 'AWS', description: 'EC2, S3, Lambda, RDS' },
    { value: 'azure', label: 'Azure', description: 'VMs, Functions, Cosmos DB' },
    { value: 'iac', label: 'Infrastructure as Code', description: 'Terraform, CloudFormation' },
    { value: 'containers', label: 'Containers & Orchestration', description: 'Docker, Kubernetes' },
  ],
  other: [],
};

const initialDraft: WizardDraft = {
  goal: '',
  current_level: '',
  known_skills: [],
  weekly_hours: 10,
  format: '',
  language: '',
  budget: '',
  skill_levels: {},
};

export function ProfileWizard() {
  const { getAccessToken } = useAuth();
  const [response, setResponse] = useState<ProfileResponse | null>(null);
  const [draft, setDraft] = useState<WizardDraft>(initialDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const options: ProfileOptions | undefined = response?.options;

  const totalSteps = 5;
  const stepLabels = ['Personal Info', 'Career Goals', 'Existing Skills', 'Preferences', 'Expectations'];

  useEffect(() => {
    let active = true;
    setLoadError(null);

    apiFetch<ProfileResponse>('/api/profile', getAccessToken)
      .then((result) => {
        if (!active) return;
        setResponse(result);
        const preferences = result.preferences;
        if (preferences) {
          setDraft({
            goal: preferences.goal,
            current_level: preferences.current_level,
            known_skills: preferences.known_skills,
            weekly_hours: preferences.weekly_hours,
            format: preferences.format,
            language: preferences.language,
            budget: preferences.budget,
            skill_levels: {},
          });
        }
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Unable to load your profile.');
      });

    return () => { active = false; };
  }, [getAccessToken, reload]);

  const updateDraft = (field: keyof WizardDraft, value: unknown) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): boolean => {
    const fieldErrors: Record<string, string> = {};
    
    if (step === 1) {
      // Personal Info validation would go here if we had personal info fields
    } else if (step === 2) {
      if (!draft.goal) fieldErrors.goal = 'Please choose a learning goal';
    } else if (step === 3) {
      // Skills are optional
    } else if (step === 4) {
      if (!draft.current_level) fieldErrors.current_level = 'Please choose your current level';
      if (!draft.format) fieldErrors.format = 'Please choose a preferred format';
      if (!draft.language) fieldErrors.language = 'Please choose a preferred language';
      if (!draft.budget) fieldErrors.budget = 'Please choose a budget option';
      if (isNaN(draft.weekly_hours) || draft.weekly_hours < 1 || draft.weekly_hours > 40) {
        fieldErrors.weekly_hours = 'Please enter valid hours (1-40)';
      }
    } else if (step === 5) {
      // Expectations are optional
    }

    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!options) return;
    setSaveError(null);
    setSaved(false);
    
    // Only validate the fields that exist in PreferenceDraft
    const draftForValidation: PreferenceDraft = {
      goal: draft.goal,
      current_level: draft.current_level,
      known_skills: draft.known_skills,
      weekly_hours: draft.weekly_hours,
      format: draft.format,
      language: draft.language,
      budget: draft.budget,
    };
    
    const fieldErrors = validateProfile(draftForValidation, options);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const result = await apiFetch<ProfileResponse>('/api/profile', getAccessToken, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draftForValidation),
      });
      setResponse(result);
      const preferences = result.preferences;
      if (preferences) {
        setDraft((prev) => ({
          ...prev,
          goal: preferences.goal,
          current_level: preferences.current_level,
          known_skills: preferences.known_skills,
          weekly_hours: preferences.weekly_hours,
          format: preferences.format,
          language: preferences.language,
          budget: preferences.budget,
        }));
        setSaved(true);
        setCurrentStep(totalSteps);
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
        <Button onClick={() => setReload((value) => value + 1)} className="mt-5">Try again</Button>
      </section>
    );
  }

  const skillDetails = skillsByGoal[draft.goal] ?? [];

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div>
            <h2 className="font-headline text-headline-md text-text">Personal information</h2>
            <p className="mt-1 text-body-sm text-muted">Helps us calibrate recommendations to your academic stage.</p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Full name" placeholder="Ananya Sharma" value={draft.name || ''} onChange={(e) => updateDraft('name', e.target.value)} />
              <Input label="College or university" placeholder="National Institute of Technology" value={draft.university || ''} onChange={(e) => updateDraft('university', e.target.value)} />
              <Select
                label="Degree"
                options={[
                  { value: 'btech_cs', label: 'B.Tech Computer Science' },
                  { value: 'bsc_ds', label: 'B.Sc Data Science' },
                  { value: 'mca', label: 'MCA' },
                  { value: 'mtech_ai', label: 'M.Tech AI & Analytics' },
                ]}
                placeholder="Choose degree"
                value={draft.degree || ''}
                onChange={(e) => updateDraft('degree', e.target.value)}
              />
              <Select
                label="Current semester"
                options={[
                  { value: 'sem3', label: 'Semester 3' },
                  { value: 'sem4', label: 'Semester 4' },
                  { value: 'sem5', label: 'Semester 5' },
                  { value: 'sem6', label: 'Semester 6' },
                  { value: 'sem7', label: 'Semester 7' },
                  { value: 'sem8', label: 'Semester 8' },
                ]}
                placeholder="Choose semester"
                value={draft.semester || ''}
                onChange={(e) => updateDraft('semester', e.target.value)}
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div>
            <h2 className="font-headline text-headline-md text-text">Choose your primary career goal</h2>
            <p className="mt-1 text-body-sm text-muted">Select the role you are preparing for next. You can switch anytime.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
              {goalOptions.map((goal) => (
                <button
                  key={goal.value}
                  type="button"
                  onClick={() => updateDraft('goal', goal.value)}
                  className={`p-4 rounded-lg border-2 text-left flex items-center justify-between transition-all duration-state-change ${
                    draft.goal === goal.value
                      ? 'border-emerald-primary bg-emerald-primary/5'
                      : 'border-border hover:border-emerald-primary'
                  }`}
                >
                  <span className="font-title text-title-md">{goal.label}</span>
                  {draft.goal === goal.value && (
                    <span className="material-symbols-outlined text-emerald-primary text-[20px]" aria-hidden="true">check_circle</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        );
      case 3:
        return (
          <div>
            <h2 className="font-headline text-headline-md text-text">Rate your existing skills</h2>
            <p className="mt-1 text-body-sm text-muted">Select your comfort level so we skip what you already know.</p>
            {skillDetails.length > 0 ? (
              <div className="mt-6 space-y-4">
                {skillDetails.map((skill) => (
                  <div key={skill.value} className="p-4 rounded-lg border border-border bg-surface">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-title text-title-md">{skill.label}</span>
                      <SegmentedControl
                        options={[
                          { value: 'beginner', label: 'Beginner' },
                          { value: 'intermediate', label: 'Intermediate' },
                          { value: 'advanced', label: 'Advanced' },
                        ]}
                        value={draft.skill_levels?.[skill.value] || 'beginner'}
                        onChange={(v) => updateDraft('skill_levels', { ...draft.skill_levels, [skill.value]: v })}
                        fullWidth
                      />
                    </div>
                    <p className="mt-1 text-body-sm text-muted">{skill.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-body-sm text-muted">Choose a learning goal to see its skills.</p>
            )}
          </div>
        );
      case 4:
        return (
          <div>
            <h2 className="font-headline text-headline-md text-text">Learning preferences</h2>
            <p className="mt-1 text-body-sm text-muted">We pace your roadmap around your college timetable.</p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Available learning time per week"
                options={[
                  { value: '4-6', label: '4–6 hours / week' },
                  { value: '10-12', label: '10–12 hours / week' },
                  { value: '15+', label: '15+ hours / week' },
                ]}
                placeholder="Choose hours"
                value={String(draft.weekly_hours)}
                onChange={(e) => updateDraft('weekly_hours', Number(e.target.value))}
              />
              <Select
                label="Preferred learning format"
                options={[
                  { value: 'interactive', label: 'Interactive labs & projects' },
                  { value: 'video', label: 'Video courses' },
                  { value: 'reading', label: 'Reading & documentation' },
                ]}
                placeholder="Choose format"
                value={draft.format}
                onChange={(e) => updateDraft('format', e.target.value)}
              />
              <Select
                label="Preferred language"
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'en_hi', label: 'English + Hindi' },
                ]}
                placeholder="Choose language"
                value={draft.language}
                onChange={(e) => updateDraft('language', e.target.value)}
              />
              <Select
                label="Resource budget"
                options={[
                  { value: 'free_only', label: 'Free resources only' },
                  { value: 'free_or_paid', label: 'Free & paid certifications' },
                ]}
                placeholder="Choose budget"
                value={draft.budget}
                onChange={(e) => updateDraft('budget', e.target.value)}
              />
            </div>
          </div>
        );
      case 5:
        return (
          <div>
            <h2 className="font-headline text-headline-md text-text">Your expectations &amp; challenges</h2>
            <p className="mt-1 text-body-sm text-muted">Share what you want to achieve this semester and where you feel stuck.</p>
            <div className="mt-6 space-y-4">
              <Textarea
                label="What do you want to achieve?"
                placeholder="Build 2 portfolio-ready analytics projects and prepare for summer internships."
                value={draft.goals_text || ''}
                onChange={(e) => updateDraft('goals_text', e.target.value)}
                rows={4}
              />
              <Textarea
                label="Current difficulties"
                placeholder="Knowing which SQL and Python topics matter most for interviews."
                value={draft.challenges_text || ''}
                onChange={(e) => updateDraft('challenges_text', e.target.value)}
                rows={3}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Learning profile</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Set your learning direction</h1>
        <p className="max-w-2xl text-sm text-muted">Tell us what you want to learn so your recommendations fit your goals and time.</p>
      </header>

      <section className="rounded-card border border-border bg-surface p-5 sm:p-6" aria-label="Profile setup progress">
        <StepProgress steps={totalSteps} currentStep={currentStep} labels={stepLabels} variant="mint" />
      </section>

      {response.preferences === null && !saved ? (
        <p role="status" className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
          No saved profile yet. Complete the wizard to get started.
        </p>
      ) : null}

      {Object.keys(errors).length > 0 ? (
        <div role="alert" className="rounded-card border border-danger bg-surface p-4 text-sm text-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-focal">
          <h2 className="font-semibold">There is a problem</h2>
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

      <form noValidate onSubmit={submit} className="space-y-6 rounded-card border border-border bg-surface p-5 sm:p-8 animate-in fade-in duration-200">
        <div id={`step-${currentStep}`} role="tabpanel" aria-labelledby={`step-${currentStep}-label`}>
          {renderStep()}
        </div>

        <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
          <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 1}>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
            <span className="font-label text-label-md">Previous</span>
          </Button>
          <span className="font-mono text-mono-sm text-muted tabular-nums">Step {currentStep} of {totalSteps}</span>
          {currentStep < totalSteps ? (
            <Button type="button" onClick={nextStep}>
              <span className="font-label text-label-md">Continue</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
            </Button>
          ) : (
            <Button type="submit" disabled={saving} isLoading={saving}>
              Generate my roadmap
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}