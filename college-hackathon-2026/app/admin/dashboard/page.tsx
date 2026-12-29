'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { parseLegacyTheme } from '@/lib/tracks';

type Registration = {
  id: string;
  team_id: string;
  full_name: string;
  email: string;
  phone: string;
  team_name: string;
  team_size: number;
  theme: string;
  main_track?: string | null;
  sub_track?: string | null;
  project_title: string | null;
  status: string;
  created_at: string;
};

function getTrackDisplay(row: Registration): { mainTrack: string; subTrack: string } {
  const legacy = parseLegacyTheme(row.theme ?? '');
  return {
    mainTrack: row.main_track || legacy.mainTrack || '—',
    subTrack: row.sub_track || legacy.subTrack || '—',
  };
}

export default function Dashboard() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      if (!supabase) {
        setError('Supabase is not configured.');
        setLoading(false);
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace('/admin/login');
        return;
      }
      const { data: profile } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!profile) {
        await supabase.auth.signOut();
        setError('Your account is not authorized as an admin.');
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) setError(error.message);
      else setRows((data || []) as Registration[]);
      setLoading(false);
    }
    load();
  }, [router]);

  const csv = () => {
    const cols = [
      'team_id',
      'full_name',
      'email',
      'phone',
      'team_name',
      'team_size',
      'main_track',
      'sub_track',
      'project_title',
      'status',
    ];
    const body = [
      cols.join(','),
      ...rows.map((r) => {
        const tracks = getTrackDisplay(r);
        return cols
          .map((c) => {
            if (c === 'main_track') return JSON.stringify(tracks.mainTrack);
            if (c === 'sub_track') return JSON.stringify(tracks.subTrack);
            return JSON.stringify(String(r[c as keyof Registration] ?? ''));
          })
          .join(',');
      }),
    ].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }));
    a.download = 'hackathon-registrations.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  async function logout() {
    await supabase?.auth.signOut();
    router.push('/admin/login');
  }

  return (
    <main className="min-h-screen px-5 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-violet-300">
              Organizer control center
            </p>
            <h1 className="mt-2 text-4xl font-black">
              Admin <span className="gradient-text">dashboard.</span>
            </h1>
          </div>
          <div className="flex gap-3">
            <button onClick={csv} className="rounded-xl border border-white/15 px-4 py-2 text-sm">
              Export CSV ↓
            </button>
            <button onClick={logout} className="rounded-xl border border-white/15 px-4 py-2 text-sm">
              Sign out
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-8 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-red-200">
            {error}
          </p>
        )}

        {loading ? (
          <p className="mt-10 text-zinc-400">Loading registrations…</p>
        ) : (
          <>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="panel rounded-2xl p-6">
                <p className="text-sm text-zinc-400">Total registrations</p>
                <p className="mt-2 text-4xl font-black">{rows.length}</p>
              </div>
              <div className="panel rounded-2xl p-6">
                <p className="text-sm text-zinc-400">Teams</p>
                <p className="mt-2 text-4xl font-black">{new Set(rows.map((r) => r.team_id)).size}</p>
              </div>
              <div className="panel rounded-2xl p-6">
                <p className="text-sm text-zinc-400">Pending</p>
                <p className="mt-2 text-4xl font-black">
                  {rows.filter((r) => r.status === 'pending').length}
                </p>
              </div>
            </div>

            <div className="panel mt-8 overflow-hidden rounded-2xl">
              <div className="border-b border-white/10 p-5 font-bold">Recent registrations</div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left text-sm">
                  <thead className="bg-white/5 text-zinc-400">
                    <tr>
                      {['Team ID', 'Team', 'Leader', 'Email', 'Main Track', 'Sub-Track', 'Status'].map(
                        (x) => (
                          <th className="px-5 py-4" key={x}>
                            {x}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const tracks = getTrackDisplay(r);
                      return (
                        <tr key={r.id} className="border-t border-white/5">
                          <td className="px-5 py-4 font-mono text-violet-300">{r.team_id}</td>
                          <td className="px-5 py-4">{r.team_name}</td>
                          <td className="px-5 py-4">{r.full_name}</td>
                          <td className="px-5 py-4">{r.email}</td>
                          <td className="px-5 py-4 font-medium">{tracks.mainTrack}</td>
                          <td className="px-5 py-4 text-zinc-300">{tracks.subTrack}</td>
                          <td className="px-5 py-4">{r.status}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {rows.length === 0 && (
                  <p className="p-8 text-center text-zinc-500">No registrations yet.</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
