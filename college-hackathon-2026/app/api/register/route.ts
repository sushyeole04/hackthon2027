import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { getMainTrack, isValidSubTrack, MAIN_TRACK_IDS } from '@/lib/tracks';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

function normalizePhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+91') && cleaned.length === 13) {
    return cleaned.slice(3);
  }
  return cleaned;
}

const optionalMemberSchema = (label: string) =>
  z
    .string()
    .trim()
    .max(100, `${label} name must be 100 characters or fewer.`)
    .refine(
      (val) => val.length === 0 || val.length >= 2,
      `${label} name must be at least 2 characters.`
    )
    .optional()
    .default('');

const registrationSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(1, "Please enter the team leader's name.")
      .min(2, 'Name must be at least 2 characters.')
      .max(100, 'Name must be 100 characters or fewer.'),
    email: z
      .string()
      .trim()
      .min(1, "Please enter the team leader's email ID.")
      .max(200, 'Email ID must be 200 characters or fewer.')
      .pipe(z.email('Please enter a valid email address.')),
    phone: z
      .string()
      .trim()
      .min(1, "Please enter the team leader's mobile number.")
      .transform(normalizePhone)
      .refine(
        (val) => INDIAN_MOBILE_REGEX.test(val),
        'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
      ),
    college: z
      .string()
      .trim()
      .min(1, 'Please enter your college name.')
      .min(2, 'College name must be at least 2 characters.')
      .max(200, 'College name must be 200 characters or fewer.'),
    team_name: z
      .string()
      .trim()
      .min(1, 'Please enter your team name.')
      .min(2, 'Team name must be at least 2 characters.')
      .max(100, 'Team name must be 100 characters or fewer.'),
    member_1: z
      .string()
      .trim()
      .min(1, "Team Member 1 (Team Leader) is required. Enter the team leader's name above.")
      .min(2, 'Team Member 1 name must be at least 2 characters.')
      .max(100, 'Team Member 1 name must be 100 characters or fewer.'),
    member_2: z
      .string()
      .trim()
      .min(1, 'Team Member 2 is required (minimum team size is 2).')
      .min(2, 'Team Member 2 name must be at least 2 characters.')
      .max(100, 'Team Member 2 name must be 100 characters or fewer.'),
    member_3: optionalMemberSchema('Team Member 3'),
    member_4: optionalMemberSchema('Team Member 4'),
    department: z.string().trim().max(100).optional().default(''),
    year: z.string().trim().max(30).optional().default(''),
    roll_number: z.string().trim().max(50).optional().default(''),
    mainTrack: z
      .string()
      .trim()
      .min(1, 'Please select a main track.')
      .refine(
        (val) => (MAIN_TRACK_IDS as readonly string[]).includes(val),
        'Please select a valid main track.'
      ),
    subTrack: z.string().trim().min(1, 'Please select a sub-track.'),
    project_title: z.string().trim().max(150).optional().default(''),
    project_description: z.string().trim().max(5000).optional().default(''),
    github_url: z
      .string()
      .trim()
      .refine(
        (val) => val === '' || z.url().safeParse(val).success,
        'Please enter a valid URL starting with https:// or http://.'
      )
      .optional()
      .default(''),
  })
  .superRefine((data, ctx) => {
    if (!getMainTrack(data.mainTrack)) return;
    if (!isValidSubTrack(data.mainTrack, data.subTrack)) {
      ctx.addIssue({
        code: 'custom',
        path: ['subTrack'],
        message: `Please select a valid sub-track under ${data.mainTrack}.`,
      });
    }
  });

function isMissingTrackColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === '42703' || error.code === 'PGRST204') {
    const msg = error.message ?? '';
    return msg.includes('main_track') || msg.includes('sub_track');
  }
  return false;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) ?? {};
    const parsed = registrationSchema.safeParse({
      ...body,
      full_name: body.full_name ?? '',
      email: body.email ?? '',
      phone: body.phone ?? '',
      college: body.college ?? '',
      team_name: body.team_name ?? '',
      member_1: body.member_1 ?? body.full_name ?? '',
      member_2: body.member_2 ?? '',
      member_3: body.member_3 ?? '',
      member_4: body.member_4 ?? '',
      mainTrack: body.mainTrack ?? body.main_track ?? '',
      subTrack: body.subTrack ?? body.sub_track ?? '',
      github_url: body.github_url ?? '',
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        {
          error: 'Please fix the highlighted fields and try again.',
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const members = [
      { label: 'Member 1 (Leader)', name: data.full_name },
      { label: 'Member 2', name: data.member_2 },
      ...(data.member_3 ? [{ label: 'Member 3', name: data.member_3 }] : []),
      ...(data.member_4 ? [{ label: 'Member 4', name: data.member_4 }] : []),
    ];

    const team_size = members.length;
    if (team_size < 2 || team_size > 4) {
      return NextResponse.json(
        {
          error: 'Team size must be between 2 and 4 members (including the Team Leader).',
          fieldErrors: {
            member_2: 'At least 2 total team members are required (Leader + Team Member 2).',
          },
        },
        { status: 400 }
      );
    }

    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase is not configured. Add your environment variables first.' },
        { status: 503 }
      );
    }

    const team_id = `CH26-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const member_names = members.map((m) => `${m.label}: ${m.name}`).join('\n');

    const basePayload = {
      team_id,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone,
      college: data.college,
      department: data.department || null,
      year: data.year || null,
      roll_number: data.roll_number || null,
      team_name: data.team_name,
      team_size,
      member_names,
      project_title: data.project_title || null,
      project_description: data.project_description || null,
      github_url: data.github_url || null,
      status: 'pending',
    };

    let { error } = await supabase.from('registrations').insert({
      ...basePayload,
      theme: data.mainTrack,
      main_track: data.mainTrack,
      sub_track: data.subTrack,
    });

    // If main_track / sub_track columns haven't been added via SQL migration yet,
    // preserve both values in the existing `theme` column so no registration is lost.
    if (isMissingTrackColumnError(error)) {
      console.warn(
        'Columns main_track/sub_track are missing on registrations; saving combined value in theme. Run supabase/schema.sql migration to add dedicated columns.'
      );
      const fallback = await supabase.from('registrations').insert({
        ...basePayload,
        theme: `${data.mainTrack} — ${data.subTrack}`,
      });
      error = fallback.error;
    }

    if (error) {
      console.error('Supabase insert error:', error);
      return NextResponse.json(
        { error: 'Could not save registration. Please try again or contact the organizers.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, team_id, team_size, mainTrack: data.mainTrack, subTrack: data.subTrack },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
