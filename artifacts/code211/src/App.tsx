import { QueryClient, QueryClientProvider, useMutation, useQueryClient } from '@tanstack/react-query';
import { resetOrganizerData, useCreateRegistration, useCreateTeam, useDeleteTeam, useGetDashboardSummary, useListAnnouncements, useListTeams, useManageTeam, useRemoveTeamMember, useUpdateTeam } from '@workspace/api-client-react';
import type { Announcement, RegistrationInput, TeamManagement } from '@workspace/api-client-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import { AlertTriangle, ArrowRight, Bell, CalendarDays, Check, ChevronDown, Clock3, Code2, Instagram, LockKeyhole, Mail, MapPin, Menu as MenuIcon, Network, PencilLine, Search, ShieldCheck, Sparkles, Trash2, Trophy, Users, UsersRound, X, Zap } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();
const EVENT_DATE = new Date('2027-04-03T08:00:00-05:00');
const REGISTRATION_CLOSE = new Date('2027-03-31T23:59:59-05:00');
const EVENT_LOCATION = 'Hoffman Estates High School / Media Center';
const CONTACT_EMAIL = 'hackathon.d211@gmail.com';
const DISCORD_URL = 'https://discord.com/invite/ZEvmePbwHZ';
const INSTAGRAM_URL = 'https://www.instagram.com/official_code211/';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/schedule', label: 'Schedule' },
  { href: '/faq', label: 'FAQ' },
  { href: '/dashboard', label: 'Live board' },
  { href: '/manage-team', label: 'Manage team' },
];

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" data-testid="link-logo">
      <span className="relative flex size-9 items-center justify-center rounded-xl bg-foreground text-primary shadow-[4px_4px_0_hsl(var(--secondary))] transition-transform group-hover:-translate-y-0.5">
        <Code2 className="size-5" strokeWidth={2.4} />
      </span>
      {!compact && <span className="display text-lg font-bold tracking-[-.04em]">code<span className="text-primary">211</span></span>}
    </Link>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  return (
    <header className="relative z-40 border-b border-foreground/10 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} data-testid={`link-nav-${item.label.toLowerCase().replace(' ', '-')}`} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted ${location === item.href ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <span className="mono hidden text-[10px] uppercase tracking-[.18em] text-muted-foreground lg:inline">Apr 3, 2027 / Hoffman Estates HS</span>
          <Link href="/register" data-testid="link-nav-register" className="group flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-bold text-background transition-all hover:-translate-y-0.5 hover:bg-primary">
            Join the build <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <button type="button" onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation' : 'Open navigation'} data-testid="button-mobile-menu" className="rounded-lg p-2 md:hidden">
          {open ? <X className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-foreground/10 bg-background px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} data-testid={`link-mobile-${item.label.toLowerCase().replace(' ', '-')}`} className="rounded-xl px-3 py-3 text-sm font-semibold hover:bg-muted">{item.label}</Link>)}
            <Link href="/register" onClick={() => setOpen(false)} data-testid="link-mobile-register" className="mt-2 rounded-xl bg-foreground px-3 py-3 text-center text-sm font-bold text-background">Join the build</Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-foreground/10 bg-foreground px-5 py-12 text-background lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div><Logo /><p className="mt-5 max-w-xs text-sm leading-6 text-background/60">One day. One idea. A room full of student builders making something real.</p></div>
          <div className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm">
            <span className="mono col-span-2 mb-2 text-[10px] uppercase tracking-[.2em] text-primary">Explore</span>
            {navItems.slice(1).map((item) => <Link key={item.href} href={item.href} data-testid={`link-footer-${item.label.toLowerCase().replace(' ', '-')}`} className="text-background/65 transition-colors hover:text-primary">{item.label}</Link>)}
          </div>
          <div className="flex items-start gap-3">
            <a href={`mailto:${CONTACT_EMAIL}`} data-testid="link-footer-email" className="rounded-full border border-background/20 p-2.5 transition-colors hover:border-primary hover:text-primary"><Mail className="size-4" /></a>
            <a href={DISCORD_URL} target="_blank" rel="noreferrer" data-testid="link-footer-discord" className="rounded-full border border-background/20 p-2.5 transition-colors hover:border-primary hover:text-primary"><Users className="size-4" /></a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" data-testid="link-footer-instagram" className="rounded-full border border-background/20 p-2.5 transition-colors hover:border-primary hover:text-primary"><Instagram className="size-4" /></a>
          </div>
        </div>
        <div className="mono mt-14 flex flex-col justify-between gap-2 border-t border-background/15 pt-5 text-[10px] uppercase tracking-[.16em] text-background/40 sm:flex-row"><span>District 211 / student-run / 2027</span><span>Hoffman Estates / Media Center</span></div>
      </div>
    </footer>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="noise min-h-[100dvh] overflow-hidden"><Navbar />{children}<Footer /></div>;
}

function Eyebrow({ children, color = 'text-primary' }: { children: React.ReactNode; color?: string }) {
  return <div className={`mono mb-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[.2em] ${color}`}><span className="size-1.5 rounded-full bg-current" />{children}</div>;
}

function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return <section className="grid-paper border-b border-foreground/10 px-5 pb-16 pt-16 lg:px-8 lg:pb-20 lg:pt-24"><div className="mx-auto max-w-7xl"><Eyebrow>{eyebrow}</Eyebrow><h1 className="display max-w-3xl text-5xl font-bold leading-[.98] tracking-[-.065em] sm:text-6xl lg:text-8xl">{title}</h1>{children && <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground">{children}</p>}</div></section>;
}

function LoadingCards({ count = 3 }: { count?: number }) {
  return <div className="grid gap-4">{Array.from({ length: count }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />)}</div>;
}

function ErrorState({ retry }: { retry?: () => void }) {
  return <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6"><p className="font-semibold">The signal dropped.</p><p className="mt-1 text-sm text-muted-foreground">We could not load this right now. Try again in a moment.</p>{retry && <button type="button" onClick={retry} data-testid="button-retry" className="mt-4 rounded-full bg-foreground px-4 py-2 text-sm font-bold text-background">Retry</button>}</div>;
}

function Countdown() {
  const getRemaining = () => Math.max(0, EVENT_DATE.getTime() - Date.now());
  const [remaining, setRemaining] = useState(getRemaining);
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getRemaining()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining / 3600000) % 24);
  const minutes = Math.floor((remaining / 60000) % 60);
  const seconds = Math.floor((remaining / 1000) % 60);
  return <div className="mt-7 grid max-w-md grid-cols-4 gap-2" aria-label="Countdown to Code211">
    {[['Days', days], ['Hours', hours], ['Mins', minutes], ['Secs', seconds]].map(([label, value]) => (
      <div key={label} className="rounded-xl border border-background/15 bg-background/[.06] px-2 py-3 text-center">
        <div className="display text-2xl font-bold text-primary sm:text-3xl">{String(value).padStart(2, '0')}</div>
        <div className="mono mt-1 text-[9px] uppercase tracking-[.16em] text-background/45">{label}</div>
      </div>
    ))}
  </div>;
}

function ThemeBar() {
  return <section className="border-b border-foreground/10 bg-secondary px-5 py-5 text-secondary-foreground lg:px-8">
    <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div><p className="mono text-[10px] uppercase tracking-[.2em] text-secondary-foreground/65">This year's theme</p><p className="display mt-1 text-2xl font-bold">TBD</p></div>
      <p className="text-sm text-secondary-foreground/75">Last year's theme: <span className="font-bold text-secondary-foreground">Level Up</span></p>
    </div>
  </section>;
}

function Home() {
  const { data: summary } = useGetDashboardSummary();
  return <Shell>
    <main>
      <section className="relative overflow-hidden bg-foreground px-5 pb-16 pt-14 text-background lg:px-8 lg:pb-24 lg:pt-20">
        <div className="absolute -right-24 -top-20 size-[430px] rounded-full border border-primary/20 bg-primary/10 blur-[1px]" /><div className="absolute -right-8 top-8 size-[275px] rounded-full border border-secondary/30" /><div className="absolute right-24 top-24 size-28 rounded-full bg-secondary/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl">
          <div className="flex items-center justify-between"><Eyebrow color="text-primary">District 211 / student-run hackathon</Eyebrow><span className="mono hidden text-[10px] uppercase tracking-[.18em] text-background/40 sm:block">01 day / 01 idea / real software</span></div>
          <div className="mt-16 grid gap-12 lg:grid-cols-[1.3fr_.7fr] lg:items-end">
            <div className="rise-in"><h1 className="display max-w-4xl text-[4.2rem] font-bold leading-[.85] tracking-[-.085em] sm:text-[7rem] lg:text-[9.2rem]">Make<br /><span className="text-primary">something</span><br /><span className="text-background/35">matter.</span></h1><p className="mt-9 max-w-md text-base leading-7 text-background/65 sm:text-lg">A one-day build sprint for District 211 high school students who have an idea, a laptop, and the nerve to ship it.</p><Countdown /><div className="mt-8 flex flex-wrap gap-3"><Link href="/register" data-testid="link-hero-register" className="group flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-1">Save your seat <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link><Link href="/about" data-testid="link-hero-about" className="rounded-full border border-background/25 px-5 py-3 text-sm font-semibold text-background transition-colors hover:border-primary hover:text-primary">How it works</Link></div></div>
            <div className="lg:pb-2"><div className="float rounded-[1.5rem] border border-background/15 bg-background/[.06] p-5 backdrop-blur"><div className="flex items-center justify-between border-b border-background/10 pb-4"><span className="mono text-[10px] uppercase tracking-[.18em] text-primary">Next up</span><span className="size-2 rounded-full bg-primary blink" /></div><p className="mt-5 text-2xl font-bold leading-tight">Schedule: TBD</p><p className="mt-3 text-sm text-background/55">Workshops and the full run of show will be announced soon.</p><div className="mono mt-6 flex items-center gap-2 text-xs text-primary"><Clock3 className="size-4" />Details coming soon</div></div><div className="mono mt-5 flex items-center gap-2 text-[10px] uppercase tracking-[.16em] text-background/40"><MapPin className="size-3 text-secondary" /> {EVENT_LOCATION}</div><Countdown /></div>
          </div>
        </div>
      </section>
      <ThemeBar />
      <section className="border-b border-foreground/10 bg-primary px-5 py-5 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 sm:flex-row sm:items-center"><p className="font-bold tracking-[-.02em]">Registration closes Wednesday, March 31, 2027.</p><Link href="/register" data-testid="link-banner-register" className="flex items-center gap-2 text-sm font-bold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">Get in the room <ArrowRight className="size-4" /></Link></div></section>
      <section className="px-5 py-20 lg:px-8 lg:py-28"><div className="mx-auto max-w-7xl"><div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]"><div><Eyebrow>Why code211</Eyebrow><h2 className="display max-w-md text-4xl font-bold leading-[.98] tracking-[-.06em] sm:text-5xl">Not a lecture.<br />A launchpad.</h2></div><div className="grid gap-x-8 gap-y-10 sm:grid-cols-2"><Feature icon={<Zap />} number="01" title="Start scrappy" text="No experience required. Come with a thought, or borrow one from the room." /><Feature icon={<Network />} number="02" title="Find your people" text="Build solo, bring a crew, or meet the teammate who makes your idea click." /><Feature icon={<Trophy />} number="03" title="Ship something real" text="A focused deadline, mentors, and a room full of builders keep the momentum moving." /><Feature icon={<Sparkles />} number="04" title="Leave with proof" text="You leave with a demo, a story, and a new line on your future application." /></div></div></div></section>
      <section className="bg-muted px-5 py-20 lg:px-8 lg:py-24"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><Eyebrow>Field notes</Eyebrow><h2 className="display text-4xl font-bold tracking-[-.06em] sm:text-5xl">A few reasons to show up.</h2></div><Link href="/about" data-testid="link-home-about" className="flex items-center gap-2 text-sm font-bold underline underline-offset-4">The full brief <ArrowRight className="size-4" /></Link></div><div className="mt-12 grid gap-4 md:grid-cols-3"><QuoteCard label="THE ROOM" quote="Everyone is figuring it out. That makes it easy to ask the first question." mark="01" /><QuoteCard label="THE PACE" quote="A day is short enough to focus and long enough to surprise yourself." mark="02" dark /><QuoteCard label="THE RECEIPT" quote="You leave with a demo, a story, and people who get why you made it." mark="03" /></div></div></section>
      <section className="px-5 py-20 lg:px-8"><div className="mx-auto max-w-7xl rounded-[2rem] bg-secondary p-8 text-secondary-foreground sm:p-12 lg:flex lg:items-end lg:justify-between"><div><Eyebrow color="text-secondary-foreground/70">Your next tab</Eyebrow><h2 className="display max-w-xl text-4xl font-bold leading-[.95] tracking-[-.06em] sm:text-6xl">Bring the idea<br />you keep saving.</h2></div><Link href="/register" data-testid="link-cta-register" className="group mt-8 flex w-fit items-center gap-2 rounded-full bg-background px-5 py-3 text-sm font-bold text-foreground lg:mt-0">Register now <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link></div></section>
    </main>
  </Shell>;
}

function Feature({ icon, number, title, text }: { icon: React.ReactNode; number: string; title: string; text: string }) {
  return <div className="relative border-t border-foreground/15 pt-5"><div className="flex items-center justify-between"><span className="text-primary [&>svg]:size-5">{icon}</span><span className="mono text-[10px] text-muted-foreground">{number}</span></div><h3 className="mt-8 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></div>;
}

function QuoteCard({ label, quote, mark, dark = false }: { label: string; quote: string; mark: string; dark?: boolean }) {
  return <div className={`min-h-64 rounded-[1.5rem] p-6 ${dark ? 'bg-foreground text-background' : 'bg-background'}`}><div className="flex justify-between"><span className="mono text-[10px] uppercase tracking-[.18em] text-primary">{label}</span><span className="mono text-xs opacity-35">{mark}</span></div><p className="mt-16 max-w-sm text-lg font-semibold leading-6 tracking-[-.02em]">“{quote}”</p></div>;
}

function About() {
  return <Shell><PageIntro eyebrow="The brief / 01" title="A day to make your idea undeniable.">Code211 is a student-run hackathon for District 211 high school students, happening Saturday, April 3, 2027 at Hoffman Estates High School in the Media Center. No gatekeeping, no pitch-deck theater — just a focused day of building, learning, and showing what you can do.</PageIntro><main>
    <section className="px-5 py-20 lg:px-8 lg:py-28"><div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[.75fr_1.25fr]"><div><Eyebrow>How the day moves</Eyebrow><h2 className="display text-4xl font-bold leading-none tracking-[-.06em] sm:text-5xl">Structure for<br />maximum momentum.</h2></div><div className="space-y-0"><Step number="01" title="Arrive with a question" text="Kick off with a quick orientation, idea prompts, and the freedom to work on whatever pulls you in." /><Step number="02" title="Turn the spark into a build" text="Form a team or fly solo. Workshops and mentors are there when you need a new tool or a second pair of eyes." /><Step number="03" title="Demo the thing" text="At the finish line, share your project with judges and the room. Finished is better than perfect." /></div></div></section>
    <section className="bg-foreground px-5 py-20 text-background lg:px-8 lg:py-24"><div className="mx-auto max-w-7xl"><div className="grid gap-12 md:grid-cols-2"><div><Eyebrow color="text-primary">What is on the table</Eyebrow><h2 className="display max-w-md text-4xl font-bold leading-none tracking-[-.06em] sm:text-5xl">The good kind<br />of pressure.</h2></div><div className="grid gap-8 sm:grid-cols-2"><InfoBlock title="Prizes" text="Judged on creativity, usefulness, technical ambition, and the story behind the build. Details announced at kickoff." /><InfoBlock title="Who can attend" text="Any District 211 high school student, regardless of experience level. Bring your curiosity — we will handle the rest." /><InfoBlock title="What to bring" text="A laptop, charger, and water bottle. Food, internet, and the workspace are on us." /><InfoBlock title="This year's theme" text="TBD for now. Last year's theme was Level Up — the new challenge will be announced soon." /></div></div></div></section>
    <section className="px-5 py-20 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-[2rem] border border-foreground/10 bg-muted p-8 sm:p-12 md:flex-row md:items-center md:justify-between"><div><Eyebrow>Ready when you are</Eyebrow><h2 className="display text-4xl font-bold tracking-[-.06em]">Your idea does not<br />need permission.</h2></div><Link href="/register" data-testid="link-about-register" className="group flex w-fit items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-bold text-background">Take a seat <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link></div></section>
  </main></Shell>;
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return <div className="grid grid-cols-[64px_1fr] gap-5 border-t border-foreground/15 py-7"><span className="mono text-xs text-secondary">{number}</span><div><h3 className="text-xl font-bold">{title}</h3><p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{text}</p></div></div>;
}
function InfoBlock({ title, text }: { title: string; text: string }) {
  return <div className="border-t border-background/15 pt-4"><h3 className="font-bold text-primary">{title}</h3><p className="mt-2 text-sm leading-6 text-background/60">{text}</p></div>;
}

function Schedule() {
  return <Shell><PageIntro eyebrow="The run of show / 02" title="The day is still taking shape.">Schedule and workshops will be announced here as soon as they are finalized. Check back for the latest details.</PageIntro><main className="px-5 py-16 lg:px-8 lg:py-24"><div className="mx-auto max-w-5xl"><div className="mb-10 flex flex-wrap items-center justify-between gap-4"><span className="mono text-[10px] uppercase tracking-[.18em] text-muted-foreground">{EVENT_LOCATION}</span><span className="rounded-full bg-secondary/15 px-3 py-1.5 text-xs font-bold text-secondary">Updates coming soon</span></div><div className="rounded-[1.5rem] border border-dashed border-foreground/20 bg-muted p-12 text-center"><CalendarDays className="mx-auto size-8 text-primary" /><p className="mt-4 font-bold">Schedule: TBD</p><p className="mt-1 text-sm text-muted-foreground">Workshops: TBD. We will post the full run of show here once it is finalized.</p></div></div></main></Shell>;
}

const faqs = [
  ['Do I need coding experience?', 'Not at all. Code211 is for curious people first. You can bring design, storytelling, research, organization, or a half-formed idea — every team needs more than code.'],
  ['Can I come without a team?', 'Absolutely. Solo projects are welcome, and the kickoff includes time to find teammates with complementary skills.'],
  ['What will this year’s theme be?', 'The 2027 theme is still TBD. Last year’s theme was Level Up, and this year’s challenge will be announced before the event.'],
  ['How much does it cost?', 'Nothing. Registration, meals, workshops, mentors, and the event itself are free for District 211 students.'],
  ['What if I cannot stay the entire day?', 'Let the organizers know when you register. We would rather have you for part of the day than not have you in the room.'],
  ['What should I bring?', 'Bring a laptop, charger, and any notes or sketches you want to start from. We provide the workspace, internet, food, and good company.'],
];

function FAQ() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<number | null>(0);
  const visible = faqs.filter(([q, a]) => `${q} ${a}`.toLowerCase().includes(search.toLowerCase()));
  return <Shell><PageIntro eyebrow="The small print / 03" title="Questions are part of the build.">If you are wondering it, someone else probably is too. Search the notes below, or send the team a message when you still need a human answer.</PageIntro><main className="px-5 py-16 lg:px-8 lg:py-24"><div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.7fr_1.3fr]"><div className="lg:sticky lg:top-8 lg:self-start"><Eyebrow>Find your answer</Eyebrow><div className="relative"><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input value={search} onChange={(e) => setSearch(e.target.value)} data-testid="input-faq-search" placeholder="Search the FAQ" className="h-12 w-full rounded-xl border border-foreground/15 bg-card pl-11 pr-4 text-sm outline-none transition-shadow focus:ring-2 focus:ring-primary/30" /></div><p className="mt-5 text-sm leading-6 text-muted-foreground">Still stuck? <a href={`mailto:${CONTACT_EMAIL}`} data-testid="link-faq-email" className="font-bold text-foreground underline underline-offset-4">Email the organizers.</a></p></div><div>{visible.length === 0 ? <div className="rounded-2xl border border-dashed p-10 text-center"><p className="font-bold">No match yet.</p><p className="mt-1 text-sm text-muted-foreground">Try a different phrase or email the team.</p></div> : visible.map(([question, answer], index) => <div key={question} className="border-t border-foreground/15"><button type="button" onClick={() => setOpen(open === index ? null : index)} data-testid={`button-faq-${index}`} className="flex w-full items-center justify-between gap-5 py-6 text-left text-lg font-bold tracking-[-.02em]"><span>{question}</span><ChevronDown className={`size-5 shrink-0 text-primary transition-transform ${open === index ? 'rotate-180' : ''}`} /></button><div className={`grid transition-[grid-template-rows] duration-300 ${open === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}><div className="overflow-hidden"><p className="max-w-2xl pb-6 text-sm leading-7 text-muted-foreground">{answer}</p></div></div></div>)}</div></div></main></Shell>;
}

type FormState = Omit<RegistrationInput, 'teamId' | 'teamName' | 'teamSize'> & { teamId: number | null };
const schools = ['James B. Conant High School', 'Hoffman Estates High School', 'Palatine High School', 'Schaumburg High School', 'William Fremd High School'];
const defaultForm: FormState = { name: '', email: '', school: '', teamId: null, experience: 'Just getting started', tShirtSize: 'Adult M', dietaryNeeds: '' };

function Register() {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [teamMode, setTeamMode] = useState<'join' | 'create'>('join');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamSize, setNewTeamSize] = useState('4');
  const [createdPin, setCreatedPin] = useState('');
  const [createdTeamId, setCreatedTeamId] = useState<number | null>(null);
  const teams = useListTeams();
  const create = useCreateRegistration();
  const createTeam = useCreateTeam();
  const update = (key: keyof FormState, value: string | number | null) => setForm((current) => ({ ...current, [key]: value }));
  const hasPinForSelectedTeam = Boolean(createdPin && createdTeamId === form.teamId);

  const makeTeam = () => {
    setError('');
    setCreatedPin('');
    setCreatedTeamId(null);
    createTeam.mutate({ data: { name: newTeamName, maxMembers: Number(newTeamSize) } }, {
      onSuccess: (team) => {
        setCreatedPin(team.deletionPin);
        setCreatedTeamId(team.id);
        setForm((current) => ({ ...current, teamId: team.id }));
        setTeamMode('join');
        teams.refetch();
      },
      onError: (e: any) => setError(e?.response?.data?.error || 'We could not create that team.'),
    });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.school || !form.tShirtSize || !form.teamId) {
      setError('Choose or create a team before submitting.');
      return;
    }
    if (new Date() > REGISTRATION_CLOSE) {
      setError('Registration is closed for this event.');
      return;
    }
    create.mutate(
      { data: { ...form, teamId: form.teamId, dietaryNeeds: form.dietaryNeeds || null } },
      {
        onSuccess: () => setSubmitted(true),
        onError: (e: any) => setError(e?.response?.data?.error || 'We could not save your registration. Please check your details and try again.'),
      },
    );
  };

  if (submitted) {
    return (
      <Shell>
        <main className="grid min-h-[70dvh] place-items-center px-5 py-20">
          <div className="rise-in max-w-xl text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[5px_5px_0_hsl(var(--secondary))]">
              <Check className="size-8" />
            </div>
            <Eyebrow>Registration received</Eyebrow>
            <h1 className="display text-5xl font-bold leading-none tracking-[-.07em] sm:text-7xl">
              You are<br /><span className="text-primary">in the room.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-md text-muted-foreground">
              Your registration was sent to the event organizers. Keep Saturday, April 3 open and watch the live board for updates.
            </p>
            {hasPinForSelectedTeam ? (
              <div className="mx-auto mt-8 max-w-md rounded-2xl bg-foreground p-6 text-left text-background">
                <p className="mono text-[10px] uppercase tracking-[.18em] text-primary">Your team management PIN</p>
                <p className="mono mt-3 text-4xl font-bold tracking-[.2em] text-primary" data-testid="text-registration-team-pin">{createdPin}</p>
                <p className="mt-3 text-sm leading-6 text-background/70">
                  Enter this four-digit PIN on Manage team to rename, resize, manage members, or delete your team.
                  The D211 code shown in Google Sheets is a separate team reference, not this PIN.
                </p>
                <p className="mt-3 text-xs font-bold text-background">Save this PIN somewhere private.</p>
              </div>
            ) : (
              <p className="mx-auto mt-8 max-w-md rounded-2xl border border-foreground/10 bg-card p-5 text-sm leading-6 text-muted-foreground">
                If you joined an existing team, ask its creator for the four-digit team management PIN.
              </p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/manage-team" data-testid="link-success-manage-team" className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">
                Manage team
              </Link>
              <Link href="/dashboard" data-testid="link-success-dashboard" className="rounded-full bg-foreground px-5 py-3 text-sm font-bold text-background">
                See the live board
              </Link>
              <Link href="/" data-testid="link-success-home" className="rounded-full border px-5 py-3 text-sm font-bold">
                Back home
              </Link>
            </div>
          </div>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <PageIntro eyebrow="Claim your spot / 04" title="Put your name on the build.">
        Registration closes Wednesday, March 31, 2027. It takes about two minutes, and you do not need a project idea to sign up.
      </PageIntro>
      <main className="px-5 py-16 lg:px-8 lg:py-24">
        <form onSubmit={submit} className="mx-auto max-w-4xl">
          <div className="grid gap-10 lg:grid-cols-[1fr_.7fr]">
            <div className="space-y-8">
              <FormSection label="About you">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Name" required value={form.name} onChange={(v) => update('name', v)} placeholder="Your full name" id="name" />
                  <Field label="Email" required type="email" value={form.email} onChange={(v) => update('email', v)} placeholder="you@school.edu" id="email" />
                  <SelectField label="School" required value={form.school} onChange={(v) => update('school', v)} id="school" options={schools} />
                </div>
              </FormSection>

              <FormSection label="Your crew">
                <div className="mb-5 flex rounded-xl bg-muted p-1">
                  <button type="button" onClick={() => setTeamMode('join')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold ${teamMode === 'join' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
                    Join a team
                  </button>
                  <button type="button" onClick={() => setTeamMode('create')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold ${teamMode === 'create' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
                    Create a team
                  </button>
                </div>
                {teamMode === 'create' ? (
                  <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
                    <div className="grid gap-5 sm:grid-cols-[1fr_130px]">
                      <Field label="Team name" required value={newTeamName} onChange={setNewTeamName} placeholder="e.g. Team Rocket" id="newTeamName" />
                      <SelectField label="Max members" value={newTeamSize} onChange={setNewTeamSize} id="newTeamSize" options={['1', '2', '3', '4']} />
                    </div>
                    <button type="button" onClick={makeTeam} disabled={createTeam.isPending} className="mt-5 rounded-full bg-foreground px-4 py-2.5 text-sm font-bold text-background">
                      {createTeam.isPending ? 'Creating…' : 'Create team'}
                    </button>
                  </div>
                ) : (
                  <div>
                    {teams.isLoading ? (
                      <LoadingCards count={2} />
                    ) : teams.isError ? (
                      <ErrorState retry={() => teams.refetch()} />
                    ) : (
                      <SelectField
                        label="Team"
                        required
                        value={form.teamId ? String(form.teamId) : ''}
                        onChange={(v) => update('teamId', Number(v))}
                        id="team"
                        options={teams.data?.filter((team) => team.available).map((team) => `${team.id}::${team.name} - ${team.memberCount}/${team.maxMembers}`) || []}
                        optionValues={teams.data?.filter((team) => team.available).map((team) => String(team.id))}
                      />
                    )}
                  </div>
                )}
                {hasPinForSelectedTeam && (
                  <div role="status" className="mt-5 rounded-2xl border border-primary/30 bg-primary/10 p-5">
                    <p className="mono text-[10px] uppercase tracking-[.18em] text-secondary">Four-digit team management PIN</p>
                    <p className="mono mt-2 text-3xl font-bold tracking-[.2em] text-primary" data-testid="text-created-team-pin">{createdPin}</p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Use this on Manage team. The D211 code in Google Sheets is a separate team reference and will not unlock these controls.
                    </p>
                  </div>
                )}
              </FormSection>

              <FormSection label="Event details">
                <div className="grid gap-5 sm:grid-cols-2">
                  <SelectField label="Experience level" value={form.experience} onChange={(v) => update('experience', v)} id="experience" options={['Just getting started', 'I have tried a few things', 'I build regularly', 'I am here to go further']} />
                  <SelectField label="T-shirt size" required value={form.tShirtSize} onChange={(v) => update('tShirtSize', v)} id="tShirtSize" options={['Youth S', 'Youth M', 'Youth L', 'Adult S', 'Adult M', 'Adult L', 'Adult XL']} />
                </div>
              </FormSection>

              <FormSection label="Make yourself comfortable">
                <TextAreaField label="Dietary needs" value={form.dietaryNeeds || ''} onChange={(v) => update('dietaryNeeds', v)} placeholder="Let us know how to feed you well." id="dietaryNeeds" />
              </FormSection>
            </div>

            <aside className="lg:pl-8">
              <div className="sticky top-8 rounded-[1.5rem] bg-foreground p-6 text-background">
                <Eyebrow color="text-primary">Before you hit send</Eyebrow>
                <ul className="space-y-5 text-sm leading-6 text-background/65">
                  <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-primary" />Registration is free for District 211 students.</li>
                  <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-background/65" />No experience or project idea is required.</li>
                  <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-primary" />Your shirt size helps us prepare your event swag.</li>
                </ul>
                {error && <p className="mt-6 rounded-xl bg-destructive/20 p-3 text-sm text-red-200" data-testid="status-registration-error">{error}</p>}
                <button type="submit" disabled={create.isPending || !form.teamId} data-testid="button-submit-registration" className="group mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60">
                  {create.isPending ? 'Saving registration…' : 'Submit registration'}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </aside>
          </div>
        </form>
      </main>
    </Shell>
  );
}

function FormSection({ label, children }: { label: string; children: React.ReactNode }) { return <section><h2 className="mono mb-5 text-[11px] uppercase tracking-[.18em] text-secondary">{label}</h2>{children}</section>; }
function Field({ label, value, onChange, placeholder, id, type = 'text', required = false }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; id: string; type?: string; required?: boolean }) { return <label className="block"><span className="mb-2 block text-sm font-bold">{label}{required && <span className="ml-1 text-primary">*</span>}</span><input required={required} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} id={id} data-testid={`input-${id}`} className="h-12 w-full rounded-xl border border-foreground/15 bg-card px-4 text-sm outline-none transition-shadow placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>; }
function SelectField({ label, value, onChange, id, options, required = false, optionValues }: { label: string; value: string; onChange: (value: string) => void; id: string; options: string[]; required?: boolean; optionValues?: string[] }) { return <label className="block"><span className="mb-2 block text-sm font-bold">{label}{required && <span className="ml-1 text-primary">*</span>}</span><select required={required} value={value} onChange={(e) => onChange(e.target.value)} id={id} data-testid={`select-${id}`} className="h-12 w-full rounded-xl border border-foreground/15 bg-card px-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"><option value="" disabled>Select one</option>{options.map((option, index) => <option key={option} value={optionValues?.[index] ?? option}>{option.includes('::') ? option.split('::')[1] : option}</option>)}</select></label>; }
function TextAreaField({ label, value, onChange, placeholder, id }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; id: string }) { return <label className="block"><span className="mb-2 block text-sm font-bold">{label}</span><textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} id={id} data-testid={`textarea-${id}`} rows={4} className="w-full resize-none rounded-xl border border-foreground/15 bg-card px-4 py-3 text-sm leading-6 outline-none transition-shadow placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>; }

function Dashboard() {
  const summary = useGetDashboardSummary();
  const announcements = useListAnnouncements();
  const teams = useListTeams();
  const [tab, setTab] = useState<'all' | 'pinned'>('all');
  const news = useMemo(() => (announcements.data || []).filter((item) => tab === 'all' || item.isPinned), [announcements.data, tab]);
  return <Shell><PageIntro eyebrow="Public signal / 05" title="The room, in real time.">The latest word from organizers and the event details that are ready to share — all in one place.</PageIntro><main className="px-5 py-16 lg:px-8 lg:py-24"><div className="mx-auto max-w-7xl"><div className="grid gap-4 sm:grid-cols-3"><Stat icon={<Users />} label="Registration status" value="OPEN" test="stat-registrations" /><Stat icon={<Network />} label="Event date" value="APR 03" test="stat-teams" /><Stat icon={<Bell />} label="Live updates" value={summary.isLoading ? '—' : String(summary.data?.announcementCount ?? 0)} test="stat-announcements" /></div><section className="mt-14"><div className="mb-6"><Eyebrow>Team roster</Eyebrow><h2 className="display text-3xl font-bold tracking-[-.05em]">Who is building.</h2></div>{teams.isLoading ? <LoadingCards count={3} /> : teams.isError ? <ErrorState retry={() => teams.refetch()} /> : teams.data?.length === 0 ? <div className="rounded-2xl border border-dashed p-8 text-sm text-muted-foreground">No teams yet. Be the first to start one.</div> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{teams.data?.map((team) => <div key={team.id} className="rounded-2xl border border-foreground/10 bg-card p-5"><div className="flex items-start justify-between gap-3"><h3 className="font-bold">{team.name}</h3><span className={`mono text-[10px] ${team.available ? 'text-primary' : 'text-muted-foreground'}`}>{team.memberCount}/{team.maxMembers}</span></div><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, team.memberCount / team.maxMembers * 100)}%` }} /></div><p className="mt-2 text-xs text-muted-foreground">{team.available ? `${team.maxMembers - team.memberCount} spot${team.maxMembers - team.memberCount === 1 ? '' : 's'} open` : 'Team full'}</p></div>)}</div>}</section><div className="mt-14 grid gap-12 lg:grid-cols-[1.1fr_.9fr]"><section><div className="mb-6 flex items-end justify-between"><div><Eyebrow>From the organizers</Eyebrow><h2 className="display text-3xl font-bold tracking-[-.05em]">Fresh from the room.</h2></div><div className="flex rounded-full border border-foreground/10 p-1"><button type="button" onClick={() => setTab('all')} data-testid="button-news-all" className={`rounded-full px-3 py-1.5 text-xs font-bold ${tab === 'all' ? 'bg-foreground text-background' : ''}`}>All</button><button type="button" onClick={() => setTab('pinned')} data-testid="button-news-pinned" className={`rounded-full px-3 py-1.5 text-xs font-bold ${tab === 'pinned' ? 'bg-foreground text-background' : ''}`}>Pinned</button></div></div>{announcements.isLoading ? <LoadingCards /> : announcements.isError ? <ErrorState retry={() => announcements.refetch()} /> : news.length === 0 ? <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">No announcements yet. The first update will land here.</div> : <div className="space-y-3">{news.map((item) => <AnnouncementCard key={item.id} item={item} />)}</div>}</section><aside><div className="rounded-[1.5rem] bg-foreground p-6 text-background"><div className="flex items-center justify-between"><Eyebrow color="text-primary">Next event</Eyebrow><CalendarDays className="size-5 text-primary" /></div><h2 className="mt-6 text-2xl font-bold leading-tight">Saturday, April 3, 2027</h2><p className="mt-3 text-sm leading-6 text-background/60">Hoffman Estates High School, Media Center</p><div className="mono mt-7 flex items-center gap-2 text-xs text-primary"><MapPin className="size-4" />Schedule: TBD</div></div><div className="mt-5 rounded-2xl border border-foreground/10 bg-muted p-5"><div className="flex items-center gap-2 text-sm font-bold"><span className="size-2 rounded-full bg-primary blink" />Live board</div><p className="mt-2 text-sm leading-6 text-muted-foreground">Keep this page open during the build day for changes and announcements.</p><Link href="/schedule" data-testid="link-dashboard-schedule" className="mt-4 flex items-center gap-2 text-sm font-bold underline underline-offset-4">View schedule <ArrowRight className="size-4" /></Link></div></aside></div></div></main></Shell>;
}

function Stat({ icon, label, value, test }: { icon: React.ReactNode; label: string; value: string; test: string }) { return <div className="rounded-2xl border border-foreground/10 bg-card p-5"><div className="flex items-center justify-between text-primary [&>svg]:size-5">{icon}<span className="mono text-[10px] text-muted-foreground">LIVE</span></div><p className="display mt-8 text-4xl font-bold tracking-[-.06em]" data-testid={test}>{value}</p><p className="mt-1 text-sm text-muted-foreground">{label}</p></div>; }
function AnnouncementCard({ item }: { item: Announcement }) { return <article className={`rounded-2xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-sm)] ${item.isPinned ? 'border-secondary/35 bg-secondary/5' : 'border-foreground/10 bg-card'}`} data-testid={`card-announcement-${item.id}`}><div className="flex items-center justify-between gap-4"><span className="mono text-[10px] font-medium uppercase tracking-[.18em] text-secondary">{item.label}</span><time className="mono text-[10px] text-muted-foreground">{new Date(item.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</time></div><h3 className="mt-4 text-lg font-bold">{item.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p></article>; }

function ManageTeam() {
  const teams = useListTeams();
  const removeTeam = useDeleteTeam();
  const unlock = useManageTeam();
  const updateTeam = useUpdateTeam();
  const removeMember = useRemoveTeamMember();
  const organizerReset = useMutation({
    mutationFn: (resetKey: string) => resetOrganizerData(
      { confirmation: 'DELETE ALL' },
      { headers: { 'x-organizer-reset-key': resetKey } },
    ),
  });
  const cache = useQueryClient();
  const [teamId, setTeamId] = useState('');
  const [pin, setPin] = useState('');
  const [organizerResetKey, setOrganizerResetKey] = useState('');
  const [organizerResetConfirmation, setOrganizerResetConfirmation] = useState('');
  const [organizerResetError, setOrganizerResetError] = useState('');
  const [organizerResetStatus, setOrganizerResetStatus] = useState('');
  const [management, setManagement] = useState<TeamManagement | null>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [capacityDraft, setCapacityDraft] = useState('');
  const [pendingAction, setPendingAction] = useState<{ kind: 'delete' } | { kind: 'remove-member'; registrationId: number; name: string } | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const invalidateTeamData = () => {
    void cache.invalidateQueries({ queryKey: teams.queryKey });
    void cache.invalidateQueries({ queryKey: ['/api/dashboard'] });
  };
  const selectTeam = (value: string) => {
    setTeamId(value);
    setPin('');
    setManagement(null);
    setError('');
    setMessage('');
    setPendingAction(null);
  };
  const unlockTeam = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!teamId || !/^\d{4}$/.test(pin)) {
      setError('Select a team and enter its four-digit PIN.');
      return;
    }
    unlock.mutate({ id: Number(teamId), data: { deletionPin: pin } }, {
      onSuccess: (result) => {
        setManagement(result);
        setNameDraft(result.name);
        setCapacityDraft(String(result.maxMembers));
      },
      onError: (e: any) => setError(e?.response?.data?.error || 'We could not verify that PIN. Please try again.'),
    });
  };
  const saveTeamSettings = (event: React.FormEvent) => {
    event.preventDefault();
    if (!management) return;
    setError('');
    setMessage('');
    updateTeam.mutate({
      id: management.id,
      data: { deletionPin: pin, name: nameDraft, maxMembers: Number(capacityDraft) },
    }, {
      onSuccess: (updated) => {
        setManagement((current) => current ? { ...current, name: updated.name, maxMembers: updated.maxMembers } : current);
        setNameDraft(updated.name);
        setCapacityDraft(String(updated.maxMembers));
        setMessage('Team details saved.');
        invalidateTeamData();
      },
      onError: (e: any) => setError(e?.response?.data?.error || 'We could not update the team. Please try again.'),
    });
  };
  const confirmPendingAction = () => {
    if (!management || !pendingAction) return;
    setError('');
    setMessage('');
    if (pendingAction.kind === 'delete') {
      removeTeam.mutate({ id: management.id, data: { deletionPin: pin } }, {
        onSuccess: () => {
          setMessage('Team deleted. Its remaining team registrations were removed.');
          setTeamId('');
          setPin('');
          setManagement(null);
          setPendingAction(null);
          invalidateTeamData();
        },
        onError: (e: any) => {
          setError(e?.response?.data?.error || 'We could not delete the team. Please try again.');
          setPendingAction(null);
        },
      });
      return;
    }
    removeMember.mutate({
      id: management.id,
      registrationId: pendingAction.registrationId,
      data: { deletionPin: pin },
    }, {
      onSuccess: () => {
        const wasLastMember = management.members.length === 1;
        if (wasLastMember) {
          setManagement(null);
          setTeamId('');
          setPin('');
          setMessage(`${pendingAction.name} was removed. The now-empty team was deleted; their registration remains on file.`);
        } else {
          setManagement((current) => current ? {
            ...current,
            members: current.members.filter((member) => member.registrationId !== pendingAction.registrationId),
          } : current);
          setMessage(`${pendingAction.name} was removed from the team. Their registration remains on file.`);
        }
        setPendingAction(null);
        invalidateTeamData();
      },
      onError: (e: any) => {
        setError(e?.response?.data?.error || 'We could not remove that member. Please try again.');
        setPendingAction(null);
      },
    });
  };
  const submitOrganizerReset = (event: React.FormEvent) => {
    event.preventDefault();
    setOrganizerResetError('');
    setOrganizerResetStatus('');
    if (organizerResetConfirmation !== 'DELETE ALL') {
      setOrganizerResetError('Type DELETE ALL exactly to confirm the production reset.');
      return;
    }
    organizerReset.mutate(organizerResetKey, {
      onSuccess: (result) => {
        setOrganizerResetKey('');
        setOrganizerResetConfirmation('');
        setOrganizerResetStatus(`Production reset complete: deleted ${result.deletedTeams} teams and ${result.deletedRegistrations} registrations. Existing Google Sheets rows were not changed.`);
        setTeamId('');
        setPin('');
        setManagement(null);
        setPendingAction(null);
        invalidateTeamData();
      },
      onError: (error: any) => {
        setOrganizerResetError(error?.data?.error || error?.response?.data?.error || 'The production reset failed. Check the key and try again.');
      },
    });
  };
  const selectedTeam = teams.data?.find((team) => team.id === Number(teamId));
  const busy = unlock.isPending || updateTeam.isPending || removeTeam.isPending || removeMember.isPending || organizerReset.isPending;

  return <Shell>
    <PageIntro eyebrow="Team admin / 06" title="Your team, under your control.">Use the four-digit PIN shown when your team was created to unlock its roster and settings.</PageIntro>
    <main className="px-5 py-12 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-7xl">
        {message && <div className="mb-5 flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm font-semibold" role="status"><Check className="size-4 text-primary" />{message}</div>}
        {teams.isLoading ? <LoadingCards count={2} /> : teams.isError ? <ErrorState retry={() => teams.refetch()} /> : !teams.data?.length ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-foreground/20 bg-card p-10 text-center">
            <UsersRound className="mx-auto size-8 text-muted-foreground" />
            <h2 className="display mt-4 text-2xl font-bold">No teams to manage</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Create or join a team during registration and keep its PIN somewhere safe.</p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,.8fr)]">
            <section className="overflow-hidden rounded-3xl border border-foreground/10 bg-card shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between gap-4 border-b border-foreground/10 px-5 py-5 sm:px-7">
                <div>
                  <p className="mono text-[10px] uppercase tracking-[.16em] text-muted-foreground">{management ? 'Team settings' : 'PIN protected'}</p>
                  <h2 className="display mt-1 text-2xl font-bold tracking-[-.04em]">{management ? 'Your team' : 'Unlock team controls'}</h2>
                </div>
                <div className={`flex size-11 items-center justify-center rounded-xl ${management ? 'bg-primary/15 text-primary' : 'bg-secondary text-secondary-foreground'}`}>
                  {management ? <ShieldCheck className="size-5" /> : <LockKeyhole className="size-5" />}
                </div>
              </div>
              <div className="px-5 py-6 sm:px-7 sm:py-7">
                <SelectField
                  label="Select team"
                  required
                  value={teamId}
                  onChange={selectTeam}
                  id="manage-team"
                  options={teams.data?.map((team) => `${team.id}::${team.name} — ${team.memberCount}/${team.maxMembers}`) || []}
                  optionValues={teams.data?.map((team) => String(team.id))}
                />
                {!management ? (
                  <form onSubmit={unlockTeam} className="mt-6">
                    <label className="block">
                      <span className="mb-2 block text-sm font-bold">Four-digit team PIN</span>
                      <input
                        type="password"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        required
                        value={pin}
                        onChange={(event) => { setPin(event.target.value.replace(/\D/g, '').slice(0, 4)); setError(''); }}
                        placeholder="••••"
                        aria-label="Four-digit team PIN"
                        aria-describedby="team-pin-help"
                        className="h-12 w-full rounded-xl border border-foreground/15 bg-background px-4 font-mono text-lg tracking-[.3em] outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
                      />
                    </label>
                    <p id="team-pin-help" className="mt-2 text-xs leading-5 text-muted-foreground">This is the PIN shown after team creation, not your school account password.</p>
                    {error && <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm font-medium text-destructive" role="alert" data-testid="status-team-management-error">{error}</p>}
                    <button type="submit" disabled={busy || !teamId || pin.length !== 4} data-testid="button-unlock-team" className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-primary-foreground shadow-[0_4px_0_hsl(var(--primary)/.45)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">
                      {unlock.isPending ? 'Checking PIN…' : 'Unlock team'} <ArrowRight className="size-4" />
                    </button>
                  </form>
                ) : (
                  <div className="mt-6 space-y-7">
                    <form onSubmit={saveTeamSettings} className="rounded-2xl border border-foreground/10 bg-muted/60 p-4 sm:p-5">
                      <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
                        <label className="block">
                          <span className="mono text-[10px] uppercase tracking-[.14em] text-muted-foreground">Team name</span>
                          <span className="mt-2 flex gap-2">
                            <input required minLength={3} maxLength={25} value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} aria-label="Team name" className="h-11 min-w-0 flex-1 rounded-lg border border-foreground/15 bg-card px-3 text-sm font-bold outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
                            <span className="flex size-11 items-center justify-center rounded-lg bg-background text-primary"><PencilLine className="size-4" /></span>
                          </span>
                        </label>
                        <SelectField label="Capacity" value={capacityDraft} onChange={setCapacityDraft} id="team-capacity" options={['1', '2', '3', '4']} />
                      </div>
                      <div className="mt-4 flex flex-col justify-between gap-3 border-t border-foreground/10 pt-4 sm:flex-row sm:items-center">
                        <span className="mono text-xs text-muted-foreground">{management.members.length} / {management.maxMembers} members</span>
                        <button type="submit" disabled={busy || !nameDraft.trim()} data-testid="button-save-team-settings" className="rounded-xl bg-secondary px-4 py-2.5 text-xs font-bold text-secondary-foreground transition hover:bg-secondary/90 disabled:opacity-50">{updateTeam.isPending ? 'Saving…' : 'Save team details'}</button>
                      </div>
                    </form>
                    {error && <p className="rounded-xl bg-destructive/10 p-3 text-sm font-medium text-destructive" role="alert" data-testid="status-team-management-error">{error}</p>}
                    <section>
                      <div className="mb-3 flex items-end justify-between gap-3">
                        <div><h3 className="display text-lg font-bold">Team members</h3><p className="mt-1 text-xs text-muted-foreground">Remove a member from this team's roster.</p></div>
                        <span className="mono text-[10px] uppercase tracking-[.12em] text-muted-foreground">{management.members.length} listed</span>
                      </div>
                      {management.members.length ? (
                        <ul className="divide-y divide-foreground/10 rounded-xl border border-foreground/10 px-4">
                          {management.members.map((member) => (
                            <li key={member.registrationId} className="flex items-center justify-between gap-3 py-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold">{member.name}</p>
                                <p className="mt-0.5 text-xs text-muted-foreground">{member.school}</p>
                              </div>
                              <button type="button" onClick={() => setPendingAction({ kind: 'remove-member', registrationId: member.registrationId, name: member.name })} disabled={busy} aria-label={`Remove ${member.name} from team`} className="shrink-0 rounded-lg border border-foreground/10 px-3 py-2 text-xs font-bold text-muted-foreground transition hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive disabled:opacity-50">Remove</button>
                            </li>
                          ))}
                        </ul>
                      ) : <div className="rounded-xl border border-dashed border-foreground/20 bg-muted/40 px-4 py-6 text-center text-sm text-muted-foreground">No members are currently on this team.</div>}
                    </section>
                    <div className="flex flex-col justify-between gap-3 border-t border-foreground/10 pt-5 sm:flex-row sm:items-center">
                      <p className="max-w-md text-xs leading-5 text-muted-foreground">Deleting a team permanently removes its remaining team registrations.</p>
                      <button type="button" onClick={() => setPendingAction({ kind: 'delete' })} disabled={busy} data-testid="button-delete-team" className="inline-flex items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-background px-4 py-3 text-xs font-bold text-destructive transition hover:bg-destructive/5 disabled:opacity-50"><Trash2 className="size-4" />Delete team</button>
                    </div>
                  </div>
                )}
              </div>
            </section>
            <aside className="flex flex-col gap-5">
              <section className="relative overflow-hidden rounded-3xl bg-secondary p-5 text-secondary-foreground shadow-[var(--shadow-md)] sm:p-6">
                <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full border border-background/10" />
                <div className="relative flex items-start justify-between gap-4">
                  <div><p className="mono text-[10px] uppercase tracking-[.17em] text-secondary-foreground/60">Selected team</p><h2 className="display mt-2 text-2xl font-bold">{management?.name || selectedTeam?.name || 'Choose a team'}</h2></div>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-background/10 text-primary"><UsersRound className="size-5" /></span>
                </div>
                <div className="relative mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-background/10 bg-background/[.06] p-3.5"><p className="mono text-[9px] uppercase tracking-[.14em] text-secondary-foreground/55">Roster</p><p className="display mt-1 text-2xl font-bold">{management?.members.length ?? selectedTeam?.memberCount ?? 0}<span className="ml-1 text-sm font-medium text-secondary-foreground/60">/ {management?.maxMembers ?? selectedTeam?.maxMembers ?? 0}</span></p></div>
                  <div className="rounded-xl border border-background/10 bg-background/[.06] p-3.5"><p className="mono text-[9px] uppercase tracking-[.14em] text-secondary-foreground/55">Access</p><p className="mt-2 flex items-center gap-2 text-xs font-bold"><span className={`size-2 rounded-full ${management ? 'bg-primary' : 'bg-background/40'}`} />{management ? 'Unlocked' : 'PIN protected'}</p></div>
                </div>
              </section>
              <section className="rounded-3xl border border-foreground/10 bg-card p-5 sm:p-6">
                <div className="flex items-start gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"><ShieldCheck className="size-5" /></div><div><h2 className="display text-base font-bold">Your PIN protects these changes</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">Only someone with the team's PIN can view its roster, change capacity, rename it, remove members, or delete the team.</p></div></div>
              </section>
            </aside>
          </div>
        )}
        <section className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-3xl border border-destructive/30 bg-card shadow-[var(--shadow-sm)]" aria-labelledby="organizer-reset-title">
          <div className="border-b border-destructive/20 bg-destructive/5 px-5 py-5 sm:px-7">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive"><AlertTriangle className="size-5" /></div>
              <div>
                <p className="mono text-[10px] uppercase tracking-[.16em] text-destructive">Organizer only / production</p>
                <h2 id="organizer-reset-title" className="display mt-1 text-2xl font-bold tracking-[-.04em]">Clear all teams and registrations</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">This permanently removes all teams and registrations from the database.</p>
              </div>
            </div>
          </div>
          <form onSubmit={submitOrganizerReset} className="grid gap-4 px-5 py-6 sm:px-7 sm:py-7">
            <label className="block">
              <span className="mb-2 block text-sm font-bold">Organizer reset key</span>
              <input
                type="password"
                autoComplete="current-password"
                minLength={32}
                required
                value={organizerResetKey}
                onChange={(event) => { setOrganizerResetKey(event.target.value); setOrganizerResetError(''); }}
                placeholder="Enter the key saved in Replit Secrets"
                aria-label="Organizer reset key"
                className="h-12 w-full rounded-xl border border-foreground/15 bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
              />
              <span className="mt-2 block text-xs leading-5 text-muted-foreground">This separate key must be at least 32 characters and is checked only by the server.</span>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold">Type DELETE ALL to confirm</span>
              <input
                type="text"
                autoComplete="off"
                required
                value={organizerResetConfirmation}
                onChange={(event) => { setOrganizerResetConfirmation(event.target.value); setOrganizerResetError(''); }}
                placeholder="DELETE ALL"
                aria-label="Type DELETE ALL to confirm"
                className="h-12 w-full rounded-xl border border-foreground/15 bg-background px-4 font-mono text-sm tracking-[.08em] outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
              />
            </label>
            {organizerResetError && <p className="rounded-xl bg-destructive/10 p-3 text-sm font-medium text-destructive" role="alert">{organizerResetError}</p>}
            {organizerResetStatus && <p className="rounded-xl border border-primary/25 bg-primary/10 p-3 text-sm font-semibold" role="status">{organizerResetStatus}</p>}
            <div className="flex flex-col justify-between gap-3 border-t border-foreground/10 pt-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-5 text-muted-foreground">The reset endpoint rejects requests from the development preview. Use this control only on the published production site.</p>
              <button type="submit" disabled={organizerReset.isPending || organizerResetKey.length < 32 || organizerResetConfirmation !== 'DELETE ALL'} data-testid="button-organizer-reset" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-destructive px-4 py-3 text-xs font-bold text-destructive-foreground transition hover:bg-destructive/90 disabled:cursor-not-allowed disabled:opacity-50">
                <Trash2 className="size-4" />{organizerReset.isPending ? 'Clearing production data…' : 'Permanently clear all'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
    {pendingAction && management && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/65 p-4 backdrop-blur-sm">
        <section role="alertdialog" aria-modal="true" aria-labelledby="manage-confirm-title" aria-describedby="manage-confirm-copy" className="w-full max-w-md rounded-3xl border border-foreground/10 bg-card p-6 shadow-[var(--shadow-md)] sm:p-7">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive"><AlertTriangle className="size-5" /></div>
          <p className="mono mt-5 text-[10px] uppercase tracking-[.16em] text-destructive">{pendingAction.kind === 'delete' ? 'Permanent action' : 'Roster change'}</p>
          <h2 id="manage-confirm-title" className="display mt-2 text-2xl font-bold tracking-[-.04em]">{pendingAction.kind === 'delete' ? `Delete ${management.name}?` : `Remove ${pendingAction.name}?`}</h2>
          <p id="manage-confirm-copy" className="mt-3 text-sm leading-6 text-muted-foreground">{pendingAction.kind === 'delete' ? 'This permanently removes the team and its remaining team registrations. This cannot be undone.' : 'This removes the member from this team roster. Their registration details remain on file.'}</p>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setPendingAction(null)} className="rounded-xl border border-foreground/15 px-4 py-3 text-xs font-bold hover:bg-muted">Cancel</button>
            <button type="button" onClick={confirmPendingAction} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-destructive px-4 py-3 text-xs font-bold text-destructive-foreground disabled:opacity-60">{pendingAction.kind === 'delete' ? <Trash2 className="size-4" /> : <UsersRound className="size-4" />}{busy ? 'Working…' : pendingAction.kind === 'delete' ? 'Delete permanently' : 'Remove member'}</button>
          </div>
        </section>
      </div>
    )}
  </Shell>;
}

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/about" component={About} />
    <Route path="/schedule" component={Schedule} />
    <Route path="/faq" component={FAQ} />
    <Route path="/register" component={Register} />
    <Route path="/dashboard" component={Dashboard} />
    <Route path="/manage-team" component={ManageTeam} />
    <Route component={NotFound} />
  </Switch>;
}

function App() {
  useEffect(() => { document.documentElement.classList.remove('dark'); }, []);
  return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>;
}

export default App;