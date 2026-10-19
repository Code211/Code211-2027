import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  CircleCheck,
  KeyRound,
  LockKeyhole,
  PencilLine,
  ShieldCheck,
  Trash2,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';
import './_group.css';

type Member = {
  id: string;
  name: string;
};

type Team = {
  id: string;
  name: string;
  capacity: number;
  members: Member[];
};

const initialTeams: Team[] = [
  {
    id: 'byte-sized',
    name: 'Byte Sized',
    capacity: 4,
    members: [
      { id: 'maya-chen', name: 'Maya Chen' },
      { id: 'jordan-patel', name: 'Jordan Patel' },
      { id: 'eli-morgan', name: 'Eli Morgan' },
    ],
  },
  {
    id: 'pixel-pioneers',
    name: 'Pixel Pioneers',
    capacity: 3,
    members: [
      { id: 'ava-wilson', name: 'Ava Wilson' },
      { id: 'noah-brooks', name: 'Noah Brooks' },
    ],
  },
  {
    id: 'solo-builder',
    name: 'Solo Builder',
    capacity: 1,
    members: [{ id: 'sam-rivera', name: 'Sam Rivera' }],
  },
];

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export function ManagementConcept() {
  const [teams, setTeams] = useState(initialTeams);
  const [selectedId, setSelectedId] = useState(initialTeams[0].id);
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [nameDraft, setNameDraft] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const selectedTeam = teams.find((team) => team.id === selectedId);

  const updateTeam = (teamId: string, updater: (team: Team) => Team) => {
    setTeams((current) => current.map((team) => (team.id === teamId ? updater(team) : team)));
  };

  const handleUnlock = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^\d{4}$/.test(pin)) {
      setPinError('Enter the four-digit PIN provided when this team was created.');
      return;
    }
    setPinError('');
    setUnlocked(true);
    setNotice('');
  };

  const beginRename = () => {
    if (!selectedTeam) return;
    setNameDraft(selectedTeam.name);
    setEditingName(true);
  };

  const saveName = () => {
    const nextName = nameDraft.trim();
    if (!selectedTeam || !nextName) return;
    updateTeam(selectedTeam.id, (team) => ({ ...team, name: nextName }));
    setEditingName(false);
    setNotice('Team name updated.');
  };

  const removeMember = (member: Member) => {
    if (!selectedTeam) return;
    updateTeam(selectedTeam.id, (team) => ({
      ...team,
      members: team.members.filter((item) => item.id !== member.id),
    }));
    setNotice(`${member.name} was removed from ${selectedTeam.name}.`);
  };

  const deleteTeam = () => {
    if (!selectedTeam) return;
    const remainingTeams = teams.filter((team) => team.id !== selectedTeam.id);
    setTeams(remainingTeams);
    setSelectedId(remainingTeams[0]?.id ?? '');
    setUnlocked(false);
    setDeleteDialogOpen(false);
    setPin('');
    setNotice(`${selectedTeam.name} was permanently deleted.`);
  };

  const activeTeam = selectedTeam;

  return (
    <div className="min-h-[100dvh] bg-[#f2f4f7] text-[#101a2a]">
      <header className="relative overflow-hidden bg-[#101b31] text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden="true">
          <div className="h-full w-full bg-[linear-gradient(rgba(255,255,255,.45)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.45)_1px,transparent_1px)] bg-[size:36px_36px]" />
        </div>
        <div className="relative mx-auto flex max-w-[1180px] items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#f27b21] font-['Space_Grotesk'] text-[15px] font-bold tracking-[-.08em] text-[#101b31]">
              211
            </div>
            <div className="leading-tight">
              <div className="font-['Space_Grotesk'] text-[17px] font-bold tracking-[-.04em]">
                code<span className="text-[#f27b21]">211</span>
              </div>
              <div className="mt-1 text-[10px] font-semibold uppercase tracking-[.15em] text-slate-400">
                District 211 hackathon
              </div>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3.5 py-2 text-[11px] font-semibold tracking-[.04em] text-slate-200 sm:flex">
            <span className="size-1.5 rounded-full bg-[#f27b21]" />
            Team management
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-300 sm:hidden">
            <UsersRound className="size-4 text-[#f27b21]" aria-hidden="true" />
            Teams
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-5 pb-16 pt-9 sm:px-8 sm:pt-12">
        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#d8dde5] pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="mono mb-3 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[.2em] text-[#596579]">
              <span className="size-1.5 rounded-full bg-[#f27b21]" />
              Team admin <span className="text-[#a4acb8]">/</span> 06
            </p>
            <h1 className="display max-w-3xl text-[clamp(2.4rem,6vw,4.35rem)] font-bold leading-[.98] tracking-[-.07em] text-[#101b31]">
              Manage your team.
            </h1>
          </div>
          <p className="max-w-[340px] text-[13px] leading-6 text-[#596579]">
            Make changes to your team registration before the hackathon. You’ll need the four-digit PIN from sign-up.
          </p>
        </div>

        {notice && (
          <div
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#c9ddd4] bg-[#edf6f0] px-4 py-3 text-[13px] text-[#285a43]"
            role="status"
          >
            <span className="flex items-center gap-2">
              <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice('')}
              className="rounded-md p-1 hover:bg-[#dcece2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285a43]"
              aria-label="Dismiss message"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(290px,.8fr)]">
          <section className="overflow-hidden rounded-[22px] border border-[#d9dee6] bg-white shadow-[0_12px_36px_rgba(16,27,49,.055)]">
            <div className="border-b border-[#e7eaf0] px-5 py-5 sm:px-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="mono text-[10px] font-medium uppercase tracking-[.16em] text-[#747f90]">
                    {unlocked ? 'Team settings' : 'Secure access'}
                  </p>
                  <h2 className="mt-1.5 font-['Space_Grotesk'] text-[21px] font-bold tracking-[-.045em] text-[#101b31]">
                    {unlocked ? 'Your team' : 'Unlock team controls'}
                  </h2>
                </div>
                <div
                  className={`flex size-10 items-center justify-center rounded-xl ${
                    unlocked ? 'bg-[#eaf4ef] text-[#36785b]' : 'bg-[#fff1e5] text-[#c65a0c]'
                  }`}
                  aria-hidden="true"
                >
                  {unlocked ? <ShieldCheck className="size-5" /> : <LockKeyhole className="size-5" />}
                </div>
              </div>
            </div>

            {!activeTeam ? (
              <div className="px-6 py-14 text-center sm:px-10">
                <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#f2f4f7] text-[#596579]">
                  <UsersRound className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-['Space_Grotesk'] text-lg font-bold">No teams to manage</h3>
                <p className="mt-2 text-sm text-[#687487]">All team registrations in this preview have been deleted.</p>
              </div>
            ) : unlocked ? (
              <div className="space-y-7 px-5 py-6 sm:px-7 sm:py-7">
                <label className="block">
                  <span className="mb-2 block text-[12px] font-bold text-[#27354a]">Select team</span>
                  <span className="relative block">
                    <select
                      value={selectedId}
                      onChange={(event) => {
                        setSelectedId(event.target.value);
                        setEditingName(false);
                        setNotice('');
                      }}
                      className="h-12 w-full appearance-none rounded-xl border border-[#d5dbe4] bg-[#fafbfc] px-4 pr-10 text-[14px] font-semibold text-[#162238] outline-none transition focus:border-[#f27b21] focus:ring-4 focus:ring-[#f27b21]/15"
                    >
                      {teams.map((team) => (
                        <option key={team.id} value={team.id}>
                          {team.name} — {team.members.length}/{team.capacity}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#738094]" aria-hidden="true" />
                  </span>
                </label>

                <div className="rounded-2xl border border-[#e4e8ee] bg-[#f8f9fb] p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <p className="mono text-[10px] uppercase tracking-[.14em] text-[#7b8594]">Team name</p>
                      {editingName ? (
                        <div className="mt-2 flex gap-2">
                          <input
                            autoFocus
                            value={nameDraft}
                            maxLength={40}
                            onChange={(event) => setNameDraft(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') saveName();
                              if (event.key === 'Escape') setEditingName(false);
                            }}
                            aria-label="New team name"
                            className="h-11 min-w-0 flex-1 rounded-lg border border-[#cdd4de] bg-white px-3 text-[15px] font-bold outline-none focus:border-[#f27b21] focus:ring-4 focus:ring-[#f27b21]/15"
                          />
                          <button
                            type="button"
                            onClick={saveName}
                            disabled={!nameDraft.trim()}
                            className="flex size-11 items-center justify-center rounded-lg bg-[#f27b21] text-[#101b31] transition hover:bg-[#ff8c36] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f27b21]"
                            aria-label="Save team name"
                          >
                            <Check className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingName(false)}
                            className="flex size-11 items-center justify-center rounded-lg border border-[#d6dce5] bg-white text-[#596579] hover:bg-[#f1f3f6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f27b21]"
                            aria-label="Cancel editing team name"
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <div className="mt-1 flex items-center gap-3">
                          <h3 className="truncate font-['Space_Grotesk'] text-[24px] font-bold tracking-[-.045em] text-[#101b31]">
                            {activeTeam.name}
                          </h3>
                          <button
                            type="button"
                            onClick={beginRename}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-bold text-[#536176] transition hover:bg-white hover:text-[#b64c08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f27b21]"
                            aria-label={`Rename ${activeTeam.name}`}
                          >
                            <PencilLine className="size-3.5" aria-hidden="true" />
                            Rename
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="min-w-[145px]">
                      <label htmlFor="team-capacity" className="mono text-[10px] uppercase tracking-[.14em] text-[#7b8594]">
                        Capacity
                      </label>
                      <div className="relative mt-2">
                        <select
                          id="team-capacity"
                          value={activeTeam.capacity}
                          onChange={(event) => {
                            const capacity = Number(event.target.value);
                            updateTeam(activeTeam.id, (team) => ({ ...team, capacity }));
                            setNotice('Team capacity updated.');
                          }}
                          className="h-11 w-full appearance-none rounded-lg border border-[#d5dbe4] bg-white px-3 pr-9 text-[13px] font-bold text-[#162238] outline-none focus:border-[#f27b21] focus:ring-4 focus:ring-[#f27b21]/15"
                        >
                          {[1, 2, 3, 4].map((capacity) => (
                            <option key={capacity} value={capacity} disabled={capacity < activeTeam.members.length}>
                              {capacity} {capacity === 1 ? 'person' : 'people'}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#738094]" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#e3e7ed] pt-4">
                    <span className="text-[12px] font-medium text-[#687487]">Registered members</span>
                    <span className="mono rounded-full bg-[#e9edf3] px-2.5 py-1 text-[11px] font-medium text-[#33435a]">
                      {activeTeam.members.length} / {activeTeam.capacity}
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#e2e6ec]" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-[#f27b21] transition-all"
                      style={{ width: `${Math.min((activeTeam.members.length / activeTeam.capacity) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-3 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-['Space_Grotesk'] text-[17px] font-bold tracking-[-.035em]">Team members</h3>
                      <p className="mt-1 text-[12px] text-[#778294]">Remove a member from this registration.</p>
                    </div>
                    <span className="mono pb-0.5 text-[10px] uppercase tracking-[.12em] text-[#919aa7]">
                      {activeTeam.members.length} listed
                    </span>
                  </div>
                  {activeTeam.members.length ? (
                    <ul className="divide-y divide-[#e9ecf1] rounded-xl border border-[#e4e8ee] px-4">
                      {activeTeam.members.map((member) => (
                        <li key={member.id} className="flex items-center justify-between gap-3 py-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e8edf5] font-['Space_Grotesk'] text-[11px] font-bold text-[#263956]">
                              {initials(member.name)}
                            </span>
                            <span className="truncate text-[13px] font-semibold text-[#29364a]">{member.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeMember(member)}
                            className="shrink-0 rounded-lg px-2.5 py-2 text-[11px] font-bold text-[#7b5360] transition hover:bg-[#fff0ef] hover:text-[#a8322c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d14a41]"
                            aria-label={`Remove ${member.name} from ${activeTeam.name}`}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="rounded-xl border border-dashed border-[#d7dde6] bg-[#fafbfc] px-4 py-5 text-center text-[13px] text-[#6c788b]">
                      There are no members on this team.
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-3 border-t border-[#e7eaf0] pt-5 sm:flex-row sm:items-center">
                  <p className="max-w-[340px] text-[11px] leading-5 text-[#7c8797]">
                    Deleting this team is permanent and removes its registration.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDeleteDialogOpen(true)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#e5c9c7] bg-white px-4 text-[12px] font-bold text-[#a43e38] transition hover:border-[#cf8d88] hover:bg-[#fff7f6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d14a41]"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Delete team
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUnlock} className="px-5 py-6 sm:px-7 sm:py-7">
                <label htmlFor="team-select" className="mb-2 block text-[12px] font-bold text-[#27354a]">
                  Select your team
                </label>
                <span className="relative block">
                  <select
                    id="team-select"
                    value={selectedId}
                    onChange={(event) => {
                      setSelectedId(event.target.value);
                      setPin('');
                      setPinError('');
                    }}
                    className="h-12 w-full appearance-none rounded-xl border border-[#d5dbe4] bg-[#fafbfc] px-4 pr-10 text-[14px] font-semibold text-[#162238] outline-none transition focus:border-[#f27b21] focus:ring-4 focus:ring-[#f27b21]/15"
                  >
                    {teams.map((team) => (
                      <option key={team.id} value={team.id}>
                        {team.name} — {team.members.length}/{team.capacity} members
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#738094]" aria-hidden="true" />
                </span>

                <label htmlFor="team-pin" className="mb-2 mt-6 block text-[12px] font-bold text-[#27354a]">
                  Four-digit team PIN
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#7a8799]" aria-hidden="true" />
                  <input
                    id="team-pin"
                    type="password"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{4}"
                    maxLength={4}
                    value={pin}
                    onChange={(event) => {
                      setPin(event.target.value.replace(/\D/g, '').slice(0, 4));
                      if (pinError) setPinError('');
                    }}
                    placeholder="••••"
                    aria-describedby={pinError ? 'pin-error' : 'pin-help'}
                    aria-invalid={Boolean(pinError)}
                    className="h-[52px] w-full rounded-xl border border-[#d5dbe4] bg-[#fafbfc] pl-11 pr-4 font-['DM_Mono'] text-[17px] tracking-[.3em] text-[#17243a] outline-none transition placeholder:text-[#a0a9b5] placeholder:tracking-[.3em] focus:border-[#f27b21] focus:ring-4 focus:ring-[#f27b21]/15"
                  />
                </div>
                {pinError ? (
                  <p id="pin-error" className="mt-2 text-[12px] font-semibold text-[#b33b35]" role="alert">
                    {pinError}
                  </p>
                ) : (
                  <p id="pin-help" className="mt-2 text-[11px] leading-5 text-[#7c8797]">
                    Use the PIN provided when this team was registered.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!activeTeam || pin.length !== 4}
                  className="mt-6 flex h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#f27b21] px-5 text-[13px] font-extrabold text-[#101b31] shadow-[0_4px_0_#ce5d0e] transition hover:bg-[#ff8b36] active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:bg-[#d9dde3] disabled:text-[#8993a1] disabled:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#f27b21]"
                >
                  Unlock team
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
                <div className="mt-5 flex gap-3 rounded-xl bg-[#f5f6f8] p-3.5">
                  <LockKeyhole className="mt-0.5 size-4 shrink-0 text-[#6d7a8f]" aria-hidden="true" />
                  <p className="text-[11px] leading-[1.65] text-[#687487]">
                    Your PIN protects team details and changes. It is not your school account password.
                  </p>
                </div>
              </form>
            )}
          </section>

          <aside className="flex flex-col gap-5">
            <section className="relative overflow-hidden rounded-[22px] bg-[#14213a] p-5 text-white shadow-[0_12px_36px_rgba(16,27,49,.11)] sm:p-6">
              <div className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full border border-white/[.08]" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-3 -top-3 size-28 rounded-full border border-white/[.08]" aria-hidden="true" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="mono text-[10px] uppercase tracking-[.17em] text-slate-400">Selected team</p>
                  <h2 className="mt-2 font-['Space_Grotesk'] text-[26px] font-bold leading-tight tracking-[-.05em]">
                    {activeTeam?.name ?? 'No team selected'}
                  </h2>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[.09] text-[#ff9a4c]">
                  <UsersRound className="size-5" aria-hidden="true" />
                </span>
              </div>
              <div className="relative mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/[.1] bg-white/[.055] p-3.5">
                  <p className="mono text-[9px] uppercase tracking-[.14em] text-slate-400">Roster</p>
                  <p className="mt-1 font-['Space_Grotesk'] text-[22px] font-bold tracking-[-.04em]">
                    {activeTeam?.members.length ?? 0}
                    <span className="ml-1 text-[14px] font-medium text-slate-400">/ {activeTeam?.capacity ?? 0}</span>
                  </p>
                </div>
                <div className="rounded-xl border border-white/[.1] bg-white/[.055] p-3.5">
                  <p className="mono text-[9px] uppercase tracking-[.14em] text-slate-400">Access</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] font-bold">
                    <span className={`size-1.5 rounded-full ${unlocked ? 'bg-[#5ed49a]' : 'bg-[#f27b21]'}`} />
                    {unlocked ? 'Unlocked' : 'PIN protected'}
                  </p>
                </div>
              </div>
              <div className="relative mt-4 flex items-center justify-between gap-3 border-t border-white/[.1] pt-4">
                <p className="text-[11px] leading-5 text-slate-300">District 211 student teams</p>
                <span className="mono rounded-md bg-white/[.08] px-2 py-1 text-[10px] text-slate-300">2027</span>
              </div>
            </section>

            <section className="rounded-[22px] border border-[#d9dee6] bg-white p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#fff0e3] text-[#bc5a12]">
                  <ShieldCheck className="size-[18px]" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-['Space_Grotesk'] text-[15px] font-bold tracking-[-.025em] text-[#15223a]">
                    Keep your PIN safe
                  </h2>
                  <p className="mt-1.5 text-[12px] leading-[1.7] text-[#697588]">
                    Only team members with the registration PIN can update the roster, change team details, or delete the team.
                  </p>
                </div>
              </div>
            </section>

            <div className="flex items-center gap-2 px-1 text-[11px] text-[#778294]">
              <UserRound className="size-3.5" aria-hidden="true" />
              <span>Questions? Ask your event organizer.</span>
            </div>
          </aside>
        </div>

        <footer className="mt-9 flex flex-col gap-2 border-t border-[#d8dde5] pt-5 text-[10px] text-[#8992a0] sm:flex-row sm:items-center sm:justify-between">
          <span className="mono uppercase tracking-[.12em]">Code211 · Team registration</span>
          <span>Build something that matters.</span>
        </footer>
      </main>

      {deleteDialogOpen && activeTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1728]/60 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDeleteDialogOpen(false);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-description"
            className="w-full max-w-[440px] rounded-[22px] border border-white/50 bg-white p-6 shadow-[0_30px_90px_rgba(5,13,25,.35)] sm:p-7"
          >
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#fff0ef] text-[#bb3730]">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </div>
            <p className="mono mt-5 text-[10px] uppercase tracking-[.16em] text-[#9a5855]">Permanent action</p>
            <h2 id="delete-title" className="mt-2 font-['Space_Grotesk'] text-[25px] font-bold leading-tight tracking-[-.05em] text-[#101b31]">
              Delete {activeTeam.name}?
            </h2>
            <p id="delete-description" className="mt-3 text-[13px] leading-6 text-[#637085]">
              This permanently removes the team and its registration. Team members will need to register again. This cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(false)}
                className="h-11 rounded-xl border border-[#d9dee6] bg-white px-4 text-[12px] font-bold text-[#435067] transition hover:bg-[#f5f6f8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b8799]"
              >
                Keep team
              </button>
              <button
                type="button"
                onClick={deleteTeam}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#be3e36] px-4 text-[12px] font-bold text-white transition hover:bg-[#a82f29] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#be3e36]"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Delete permanently
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
