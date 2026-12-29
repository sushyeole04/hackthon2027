'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, GraduationCap, ShieldCheck, Sprout } from 'lucide-react';
import { getMainTrack, isValidSubTrack, TRACKS, type MainTrackId } from '@/lib/tracks';

const TRACK_ICONS: Record<MainTrackId, typeof ShieldCheck> = {
  Cybersecurity: ShieldCheck,
  Agritech: Sprout,
  EdTech: GraduationCap,
};

const DEFAULT_COLLEGE = '';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

type FormState = {
  full_name: string;
  email: string;
  phone: string;
  college: string;
  team_name: string;
  roll_number: string;
  department: string;
  year: string;
  member_2: string;
  member_3: string;
  member_4: string;
  mainTrack: string;
  subTrack: string;
  project_title: string;
  project_description: string;
};

type FieldKey = keyof FormState | 'member_1';
type FieldErrors = Partial<Record<FieldKey, string>>;

const initialForm: FormState = {
  full_name: '',
  email: '',
  phone: '',
  college: DEFAULT_COLLEGE,
  team_name: '',
  roll_number: '',
  department: '',
  year: '',
  member_2: '',
  member_3: '',
  member_4: '',
  mainTrack: '',
  subTrack: '',
  project_title: '',
  project_description: '',
};

function normalizePhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+91') && cleaned.length === 13) {
    return cleaned.slice(3);
  }
  return cleaned;
}

function validateField(field: FieldKey, form: FormState): string {
  switch (field) {
    case 'full_name': {
      const v = form.full_name.trim();
      if (!v) return "Please enter the team leader's name.";
      if (v.length < 2) return 'Name must be at least 2 characters.';
      if (v.length > 100) return 'Name must be 100 characters or fewer.';
      return '';
    }
    case 'email': {
      const v = form.email.trim();
      if (!v) return "Please enter the team leader's email ID.";
      if (v.length > 200) return 'Email ID must be 200 characters or fewer.';
      if (!EMAIL_REGEX.test(v)) return 'Please enter a valid email address.';
      return '';
    }
    case 'phone': {
      const raw = form.phone.trim();
      if (!raw) return "Please enter the team leader's mobile number.";
      const normalized = normalizePhone(raw);
      if (!INDIAN_MOBILE_REGEX.test(normalized)) {
        return 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
      }
      return '';
    }
    case 'college': {
      const v = form.college.trim();
      if (!v) return 'Please enter your college name.';
      if (v.length < 2) return 'College name must be at least 2 characters.';
      if (v.length > 200) return 'College name must be 200 characters or fewer.';
      return '';
    }
    case 'team_name': {
      const v = form.team_name.trim();
      if (!v) return 'Please enter your team name.';
      if (v.length < 2) return 'Team name must be at least 2 characters.';
      if (v.length > 100) return 'Team name must be 100 characters or fewer.';
      return '';
    }
    case 'member_1': {
      const v = form.full_name.trim();
      if (!v) return "Team Member 1 (Team Leader) is required. Enter the team leader's name above.";
      if (v.length < 2) return 'Team Member 1 name must be at least 2 characters.';
      return '';
    }
    case 'member_2': {
      const v = form.member_2.trim();
      if (!v) return 'Team Member 2 is required (minimum team size is 2).';
      if (v.length < 2) return 'Team Member 2 name must be at least 2 characters.';
      if (v.length > 100) return 'Team Member 2 name must be 100 characters or fewer.';
      return '';
    }
    case 'member_3': {
      const v = form.member_3.trim();
      if (!v) return '';
      if (v.length < 2) return 'Team Member 3 name must be at least 2 characters.';
      if (v.length > 100) return 'Team Member 3 name must be 100 characters or fewer.';
      return '';
    }
    case 'member_4': {
      const v = form.member_4.trim();
      if (!v) return '';
      if (v.length < 2) return 'Team Member 4 name must be at least 2 characters.';
      if (v.length > 100) return 'Team Member 4 name must be 100 characters or fewer.';
      return '';
    }
    case 'mainTrack': {
      if (!form.mainTrack) return 'Please select a main track.';
      if (!getMainTrack(form.mainTrack)) return 'Please select a valid main track.';
      return '';
    }
    case 'subTrack': {
      if (!form.mainTrack) return 'Please select a main track first.';
      if (!form.subTrack) return `Please select a sub-track under ${form.mainTrack}.`;
      if (!isValidSubTrack(form.mainTrack, form.subTrack)) {
        return `Please select a valid sub-track under ${form.mainTrack}.`;
      }
      return '';
    }
    default:
      return '';
  }
}

const validatedFields: FieldKey[] = [
  'full_name',
  'email',
  'phone',
  'college',
  'team_name',
  'member_1',
  'member_2',
  'member_3',
  'member_4',
  'mainTrack',
  'subTrack',
];

function validateAll(form: FormState): FieldErrors {
  const nextErrors: FieldErrors = {};
  for (const field of validatedFields) {
    const message = validateField(field, form);
    if (message) nextErrors[field] = message;
  }
  return nextErrors;
}

export default function Register() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    text: string;
    teamId?: string;
    teamName?: string;
    teamSize?: number;
    mainTrack?: string;
    subTrack?: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const selectedTrack = useMemo(() => getMainTrack(form.mainTrack), [form.mainTrack]);

  const totalMembers = useMemo(() => {
    const names = [form.full_name, form.member_2, form.member_3, form.member_4]
      .map((name) => name.trim())
      .filter(Boolean);
    return names.length;
  }, [form.full_name, form.member_2, form.member_3, form.member_4]);

  function fieldClass(field: FieldKey) {
    return errors[field]
      ? 'field mt-2 !border-red-400/70 focus:!border-red-400'
      : 'field mt-2';
  }

  function renderError(field: FieldKey) {
    const message = errors[field];
    if (!message) return null;
    return (
      <p id={`${field}-error`} role="alert" className="mt-1.5 text-xs text-red-300">
        {message}
      </p>
    );
  }

  function change(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const name = e.target.name as keyof FormState;
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name] || (name === 'full_name' && errors.member_1)) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        if (name === 'full_name') delete updated.member_1;
        return updated;
      });
    }
  }

  function selectMainTrack(trackId: MainTrackId) {
    setForm((prev) => {
      if (prev.mainTrack === trackId) return prev;
      return { ...prev, mainTrack: trackId, subTrack: '' };
    });
    setErrors((prev) => {
      const updated = { ...prev };
      delete updated.mainTrack;
      delete updated.subTrack;
      return updated;
    });
  }

  function selectSubTrack(subTrackTitle: string) {
    setForm((prev) => ({ ...prev, subTrack: subTrackTitle }));
    setErrors((prev) => {
      const updated = { ...prev };
      delete updated.subTrack;
      return updated;
    });
  }

  function blur(field: FieldKey) {
    const message = validateField(field, form);
    setErrors((prev) => {
      const updated = { ...prev };
      if (message) {
        updated[field] = message;
      } else {
        delete updated[field];
      }
      if (field === 'full_name') {
        const m1Error = validateField('member_1', form);
        if (m1Error) updated.member_1 = m1Error;
        else delete updated.member_1;
      }
      return updated;
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    const validationErrors = validateAll(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({
        type: 'error',
        text: 'Please fill in all required fields and fix the highlighted errors below.',
      });
      const firstKey = Object.keys(validationErrors)[0];
      const targetId =
        firstKey === 'member_1'
          ? 'full_name'
          : firstKey === 'mainTrack'
            ? 'main-track-section'
            : firstKey === 'subTrack'
              ? 'sub-track-section'
              : firstKey;
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
        el.focus();
      }
      return;
    }

    setErrors({});
    setBusy(true);

    try {
      const payload = {
        ...form,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: normalizePhone(form.phone),
        college: form.college.trim(),
        team_name: form.team_name.trim(),
        member_1: form.full_name.trim(),
        member_2: form.member_2.trim(),
        member_3: form.member_3.trim(),
        member_4: form.member_4.trim(),
        roll_number: form.roll_number.trim(),
        department: form.department.trim(),
        mainTrack: form.mainTrack,
        subTrack: form.subTrack,
        theme: form.mainTrack,
        project_title: form.project_title.trim(),
        project_description: form.project_description.trim(),
      };

      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setErrors(data.fieldErrors as FieldErrors);
        }
        throw new Error(data.error || 'Registration failed. Please try again.');
      }

      setStatus({
        type: 'success',
        text: 'Registration successful! Save your Team ID for event check-in.',
        teamId: data.team_id,
        teamName: payload.team_name,
        teamSize: data.team_size ?? totalMembers,
        mainTrack: data.mainTrack ?? payload.mainTrack,
        subTrack: data.subTrack ?? payload.subTrack,
      });
      setForm(initialForm);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Something went wrong. Please try again.',
      });
    } finally {
      setBusy(false);
    }
  }

  const teamSizeBadgeValid = totalMembers >= 2 && totalMembers <= 4;
  const SelectedTrackIcon = selectedTrack ? TRACK_ICONS[selectedTrack.id] : null;

  return (
    <main className="min-h-screen px-5 py-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-sm text-violet-300 hover:text-violet-200">
          ← Back to home
        </Link>

        <div className="panel glow mt-6 rounded-3xl p-6 md:p-10">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-violet-300">
            INNOVEX 2027 · Team registration
          </p>
          <h1 className="mt-3 text-4xl font-black">
            Join the <span className="gradient-text">hackathon.</span>
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            Register a team of 2 to 4 members (including the Team Leader) and choose your track &amp;
            problem statement. Fields marked <span className="text-violet-300">*</span> are
            required.
          </p>

          {status && (
            <div
              role={status.type === 'success' ? 'status' : 'alert'}
              className={
                status.type === 'success'
                  ? 'mt-6 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-sm text-emerald-100'
                  : 'mt-6 rounded-xl border border-red-400/40 bg-red-400/10 p-4 text-sm text-red-200'
              }
            >
              <p className="font-semibold">{status.text}</p>
              {status.type === 'success' && status.teamId && (
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-emerald-200/90">
                  <span>
                    Team ID: <strong className="font-mono text-white">{status.teamId}</strong>
                  </span>
                  {status.teamName && (
                    <span>
                      Team: <strong className="text-white">{status.teamName}</strong>
                    </span>
                  )}
                  {status.teamSize && (
                    <span>
                      Total Members: <strong className="text-white">{status.teamSize}</strong>
                    </span>
                  )}
                  {status.mainTrack && (
                    <span>
                      Main Track: <strong className="text-white">{status.mainTrack}</strong>
                    </span>
                  )}
                  {status.subTrack && (
                    <span>
                      Sub-Track: <strong className="text-white">{status.subTrack}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <form onSubmit={submit} noValidate className="mt-8 space-y-6">
            {/* Section 1: Team Leader Details */}
            <section>
              <h2 className="text-xl font-bold">Team Leader Details</h2>
              <p className="mt-1 text-xs text-zinc-400">
                Primary contact for your team. The Team Leader is counted as Team Member 1.
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="block text-sm" htmlFor="full_name">
                  Name <span className="text-violet-300">*</span>
                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    className={fieldClass('full_name')}
                    placeholder="Enter team leader's full name"
                    value={form.full_name}
                    onChange={change}
                    onBlur={() => blur('full_name')}
                    aria-invalid={Boolean(errors.full_name)}
                    aria-describedby={errors.full_name ? 'full_name-error' : undefined}
                    required
                  />
                  {renderError('full_name')}
                </label>

                <label className="block text-sm" htmlFor="email">
                  Email ID <span className="text-violet-300">*</span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className={fieldClass('email')}
                    placeholder="leader@example.com"
                    value={form.email}
                    onChange={change}
                    onBlur={() => blur('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    required
                  />
                  {renderError('email')}
                </label>

                <label className="block text-sm" htmlFor="phone">
                  Mobile Number <span className="text-violet-300">*</span>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    className={fieldClass('phone')}
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={change}
                    onBlur={() => blur('phone')}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
                    required
                  />
                  {errors.phone ? (
                    renderError('phone')
                  ) : (
                    <p id="phone-hint" className="mt-1.5 text-xs text-zinc-500">
                      10-digit Indian mobile number (starts with 6–9). +91 prefix allowed.
                    </p>
                  )}
                </label>

                <label className="block text-sm" htmlFor="team_name">
                  Team Name <span className="text-violet-300">*</span>
                  <input
                    id="team_name"
                    name="team_name"
                    type="text"
                    className={fieldClass('team_name')}
                    placeholder="Enter your team name"
                    value={form.team_name}
                    onChange={change}
                    onBlur={() => blur('team_name')}
                    aria-invalid={Boolean(errors.team_name)}
                    aria-describedby={errors.team_name ? 'team_name-error' : undefined}
                    required
                  />
                  {renderError('team_name')}
                </label>
              </div>

              <label className="mt-4 block text-sm" htmlFor="college">
                College Name <span className="text-violet-300">*</span>
                <input
                  id="college"
                  name="college"
                  type="text"
                  className={fieldClass('college')}
                  placeholder="Enter your college name"
                  value={form.college}
                  onChange={change}
                  onBlur={() => blur('college')}
                  aria-invalid={Boolean(errors.college)}
                  aria-describedby={errors.college ? 'college-error' : undefined}
                  required
                />
                {renderError('college')}
              </label>

              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <label className="block text-sm" htmlFor="roll_number">
                  Roll Number <span className="text-xs text-zinc-500">(Optional)</span>
                  <input
                    id="roll_number"
                    name="roll_number"
                    type="text"
                    className="field mt-2"
                    placeholder="College roll number"
                    value={form.roll_number}
                    onChange={change}
                  />
                </label>

                <label className="block text-sm" htmlFor="department">
                  Department / Branch <span className="text-xs text-zinc-500">(Optional)</span>
                  <input
                    id="department"
                    name="department"
                    type="text"
                    className="field mt-2"
                    placeholder="Computer Science"
                    value={form.department}
                    onChange={change}
                  />
                </label>

                <label className="block text-sm" htmlFor="year">
                  Academic Year <span className="text-xs text-zinc-500">(Optional)</span>
                  <select
                    id="year"
                    name="year"
                    className="field mt-2"
                    value={form.year}
                    onChange={change}
                  >
                    <option value="">Select year</option>
                    {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'].map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            {/* Section 2: Team Member Details */}
            <section className="border-t border-white/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">Team Member Details</h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Minimum 2 and maximum 4 members total (1 Leader + 1 to 3 additional members).
                  </p>
                </div>
                <span
                  aria-live="polite"
                  className={
                    teamSizeBadgeValid
                      ? 'rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300'
                      : 'rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300'
                  }
                >
                  {totalMembers} / 4 members
                </span>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="block text-sm" htmlFor="member_1">
                  <span className="flex items-center justify-between gap-2">
                    <span>
                      Team Member 1 <span className="text-violet-300">*</span>
                    </span>
                    <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[11px] font-medium text-violet-200">
                      Team Leader
                    </span>
                  </span>
                  <input
                    id="member_1"
                    name="member_1"
                    type="text"
                    readOnly
                    className={`${fieldClass('member_1')} cursor-not-allowed opacity-85`}
                    placeholder="Auto-filled from Team Leader Name"
                    value={form.full_name}
                    aria-invalid={Boolean(errors.member_1)}
                    aria-describedby={errors.member_1 ? 'member_1-error' : 'member_1-hint'}
                  />
                  {errors.member_1 ? (
                    renderError('member_1')
                  ) : (
                    <p id="member_1-hint" className="mt-1.5 text-xs text-zinc-500">
                      Automatically synced with the Team Leader Name above.
                    </p>
                  )}
                </label>

                <label className="block text-sm" htmlFor="member_2">
                  <span className="flex items-center justify-between gap-2">
                    <span>
                      Team Member 2 <span className="text-violet-300">*</span>
                    </span>
                    <span className="text-[11px] font-medium text-violet-300">Required</span>
                  </span>
                  <input
                    id="member_2"
                    name="member_2"
                    type="text"
                    className={fieldClass('member_2')}
                    placeholder="Enter Team Member 2's full name"
                    value={form.member_2}
                    onChange={change}
                    onBlur={() => blur('member_2')}
                    aria-invalid={Boolean(errors.member_2)}
                    aria-describedby={errors.member_2 ? 'member_2-error' : undefined}
                    required
                  />
                  {renderError('member_2')}
                </label>

                <label className="block text-sm" htmlFor="member_3">
                  <span className="flex items-center justify-between gap-2">
                    <span>Team Member 3</span>
                    <span className="text-[11px] text-zinc-500">Optional</span>
                  </span>
                  <input
                    id="member_3"
                    name="member_3"
                    type="text"
                    className={fieldClass('member_3')}
                    placeholder="Enter Team Member 3's full name"
                    value={form.member_3}
                    onChange={change}
                    onBlur={() => blur('member_3')}
                    aria-invalid={Boolean(errors.member_3)}
                    aria-describedby={errors.member_3 ? 'member_3-error' : undefined}
                  />
                  {renderError('member_3')}
                </label>

                <label className="block text-sm" htmlFor="member_4">
                  <span className="flex items-center justify-between gap-2">
                    <span>Team Member 4</span>
                    <span className="text-[11px] text-zinc-500">Optional</span>
                  </span>
                  <input
                    id="member_4"
                    name="member_4"
                    type="text"
                    className={fieldClass('member_4')}
                    placeholder="Enter Team Member 4's full name"
                    value={form.member_4}
                    onChange={change}
                    onBlur={() => blur('member_4')}
                    aria-invalid={Boolean(errors.member_4)}
                    aria-describedby={errors.member_4 ? 'member_4-error' : undefined}
                  />
                  {renderError('member_4')}
                </label>
              </div>
            </section>

            {/* Section 3: Track & Sub-Track Selection */}
            <section id="main-track-section" className="border-t border-white/10 pt-6">
              <div>
                <h2 className="text-xl font-bold">
                  Track Selection <span className="text-violet-300">*</span>
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Choose a main track to view its problem statements, then select one sub-track.
                </p>
              </div>

              <fieldset
                className="mt-4"
                aria-invalid={Boolean(errors.mainTrack)}
                aria-describedby={errors.mainTrack ? 'mainTrack-error' : undefined}
              >
                <legend className="sr-only">Main Track</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {TRACKS.map((track) => {
                    const Icon = TRACK_ICONS[track.id];
                    const isSelected = form.mainTrack === track.id;
                    return (
                      <label
                        key={track.id}
                        className={[
                          'group relative flex cursor-pointer flex-col rounded-2xl border p-4 transition-all duration-200 focus-within:ring-2 focus-within:ring-violet-400/70',
                          isSelected
                            ? 'border-violet-400 bg-gradient-to-br from-violet-500/20 to-blue-500/15 shadow-[0_0_24px_rgba(139,92,246,0.22)]'
                            : errors.mainTrack
                              ? 'border-red-400/40 bg-[#0c0b19] hover:border-violet-400/50 hover:bg-white/[0.04]'
                              : 'border-[#383252] bg-[#0c0b19] hover:border-violet-400/50 hover:bg-white/[0.04]',
                        ].join(' ')}
                      >
                        <input
                          type="radio"
                          name="mainTrack"
                          value={track.id}
                          checked={isSelected}
                          onChange={() => selectMainTrack(track.id)}
                          className="sr-only"
                        />
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={[
                              'inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors',
                              isSelected
                                ? 'border-violet-400/50 bg-violet-500/25 text-violet-100'
                                : 'border-white/10 bg-white/5 text-violet-300 group-hover:border-violet-400/30',
                            ].join(' ')}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          {isSelected ? (
                            <CheckCircle2
                              className="h-5 w-5 shrink-0 text-violet-300"
                              aria-hidden="true"
                            />
                          ) : (
                            <span
                              className="h-5 w-5 shrink-0 rounded-full border border-white/20"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <span className="mt-3 text-base font-bold text-white">{track.label}</span>
                        <span className="mt-1 text-xs leading-5 text-zinc-400">
                          {track.tagline}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {renderError('mainTrack')}

              {/* Dynamic Cascading Sub-Tracks */}
              {selectedTrack && (
                <div
                  id="sub-track-section"
                  key={selectedTrack.id}
                  className="track-enter mt-6 rounded-2xl border border-violet-400/20 bg-[#0b0a17]/75 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {SelectedTrackIcon && (
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15 text-violet-200">
                          <SelectedTrackIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                      <div>
                        <h3 className="text-base font-bold text-white">
                          {selectedTrack.label} Sub-Tracks <span className="text-violet-300">*</span>
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Select one problem statement under {selectedTrack.label}.
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold text-violet-200">
                      {form.subTrack ? '1 selected' : 'Select 1 of 5'}
                    </span>
                  </div>

                  <fieldset
                    className="mt-4"
                    aria-invalid={Boolean(errors.subTrack)}
                    aria-describedby={errors.subTrack ? 'subTrack-error' : undefined}
                  >
                    <legend className="sr-only">{selectedTrack.label} Sub-Tracks</legend>
                    <div className="grid gap-3 md:grid-cols-2">
                      {selectedTrack.subTracks.map((sub, idx) => {
                        const isSelected = form.subTrack === sub.title;
                        const isLastOdd =
                          selectedTrack.subTracks.length % 2 === 1 &&
                          idx === selectedTrack.subTracks.length - 1;
                        return (
                          <label
                            key={sub.id}
                            className={[
                              'group relative flex cursor-pointer flex-col rounded-xl border p-4 transition-all duration-200 focus-within:ring-2 focus-within:ring-violet-400/70',
                              isLastOdd ? 'md:col-span-2' : '',
                              isSelected
                                ? 'border-violet-400 bg-gradient-to-br from-violet-500/20 to-blue-500/10 shadow-[0_0_20px_rgba(139,92,246,0.18)]'
                                : errors.subTrack
                                  ? 'border-red-400/35 bg-[#0c0b19] hover:border-violet-400/50 hover:bg-white/[0.04]'
                                  : 'border-[#383252] bg-[#0c0b19] hover:border-violet-400/50 hover:bg-white/[0.04]',
                            ].join(' ')}
                          >
                            <input
                              type="radio"
                              name="subTrack"
                              value={sub.title}
                              checked={isSelected}
                              onChange={() => selectSubTrack(sub.title)}
                              className="sr-only"
                            />
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2.5">
                                <span
                                  className={[
                                    'mt-0.5 inline-flex shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold',
                                    isSelected
                                      ? 'bg-violet-400/25 text-violet-100'
                                      : 'bg-white/5 text-zinc-400',
                                  ].join(' ')}
                                >
                                  0{idx + 1}
                                </span>
                                <span className="text-sm font-bold leading-snug text-white">
                                  {sub.title}
                                </span>
                              </div>
                              <span
                                aria-hidden="true"
                                className={[
                                  'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors',
                                  isSelected
                                    ? 'border-violet-300 bg-violet-400'
                                    : 'border-white/25 group-hover:border-violet-300/60',
                                ].join(' ')}
                              >
                                {isSelected && (
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#070711]" />
                                )}
                              </span>
                            </div>
                            <p className="mt-2 pl-8 text-xs leading-5 text-zinc-400">
                              {sub.description}
                            </p>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                  {renderError('subTrack')}
                </div>
              )}
            </section>

            {/* Section 4: Project Idea (existing optional fields preserved) */}
            <section className="border-t border-white/10 pt-6">
              <h2 className="text-xl font-bold">Project Idea</h2>
              <div className="mt-4 space-y-4">
                <label className="block text-sm" htmlFor="project_title">
                  Project Title <span className="text-xs text-zinc-500">(Optional)</span>
                  <input
                    id="project_title"
                    name="project_title"
                    type="text"
                    className="field mt-2"
                    value={form.project_title}
                    onChange={change}
                  />
                </label>

                <label className="block text-sm" htmlFor="project_description">
                  Project Description <span className="text-xs text-zinc-500">(Optional)</span>
                  <textarea
                    id="project_description"
                    name="project_description"
                    className="field mt-2"
                    rows={4}
                    value={form.project_description}
                    onChange={change}
                    placeholder="What problem will your project solve?"
                  />
                </label>
              </div>
            </section>

            <button type="submit" className="btn w-full disabled:opacity-60" disabled={busy}>
              {busy ? 'Submitting…' : 'Submit registration →'}
            </button>
            <p className="text-xs leading-5 text-zinc-500">
              By submitting, you confirm that the details are accurate and agree to be contacted by
              the event organizers about this registration.
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
