'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

const themes = [
  'Web Development',
  'Mobile App Development',
  'Cloud Computing',
  'Cybersecurity',
  'IoT',
  'Open Innovation',
];

const DEFAULT_COLLEGE = 'Yashwantrao Mohite College of Arts, Science and Commerce';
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
  theme: string;
  project_title: string;
  project_description: string;
  github_url: string;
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
  theme: themes[0],
  project_title: '',
  project_description: '',
  github_url: '',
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
  'github_url',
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
  } | null>(null);
  const [busy, setBusy] = useState(false);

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
      const targetId = firstKey === 'member_1' ? 'full_name' : firstKey;
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus();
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
        project_title: form.project_title.trim(),
        project_description: form.project_description.trim(),
        github_url: form.github_url.trim(),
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

      const registeredTeamName = payload.team_name;
      setStatus({
        type: 'success',
        text: 'Registration successful! Save your Team ID for event check-in.',
        teamId: data.team_id,
        teamName: registeredTeamName,
        teamSize: data.team_size ?? totalMembers,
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

  return (
    <main className="min-h-screen px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-violet-300 hover:text-violet-200">
          ← Back to home
        </Link>

        <div className="panel glow mt-6 rounded-3xl p-6 md:p-10">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-violet-300">
            INNOVEX 2026 · Team registration
          </p>
          <h1 className="mt-3 text-4xl font-black">
            Join the <span className="gradient-text">hackathon.</span>
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            Register a team of 2 to 4 members (including the Team Leader). Fields marked{' '}
            <span className="text-violet-300">*</span> are required.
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

            {/* Section 3: Project Idea (existing section preserved) */}
            <section className="border-t border-white/10 pt-6">
              <h2 className="text-xl font-bold">Project Idea</h2>
              <div className="mt-4 space-y-4">
                <label className="block text-sm" htmlFor="theme">
                  Preferred Theme
                  <select
                    id="theme"
                    name="theme"
                    className="field mt-2"
                    value={form.theme}
                    onChange={change}
                  >
                    {themes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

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

                <label className="block text-sm" htmlFor="github_url">
                  GitHub Repository / Profile{' '}
                  <span className="text-xs text-zinc-500">(Optional)</span>
                  <input
                    id="github_url"
                    name="github_url"
                    type="url"
                    className={fieldClass('github_url')}
                    value={form.github_url}
                    onChange={change}
                    onBlur={() => blur('github_url')}
                    placeholder="https://github.com/..."
                    aria-invalid={Boolean(errors.github_url)}
                    aria-describedby={errors.github_url ? 'github_url-error' : undefined}
                  />
                  {renderError('github_url')}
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
