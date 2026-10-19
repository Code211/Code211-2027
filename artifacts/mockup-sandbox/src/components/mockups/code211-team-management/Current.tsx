import './_group.css';

export function Current() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-foreground/10 bg-background/90 px-8 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span className="display text-xl font-bold tracking-tight">code<span className="text-primary">211</span></span>
          <nav className="flex items-center gap-8 text-sm font-semibold text-muted-foreground">
            <span>Home</span><span>About</span><span>Schedule</span><span>FAQ</span><span>Live board</span>
            <span className="text-foreground">Manage team</span>
          </nav>
        </div>
      </header>
      <section className="grid-paper border-b border-foreground/10 px-8 pb-14 pt-14">
        <div className="mx-auto max-w-7xl">
          <p className="mono mb-4 flex items-center gap-2 text-[11px] uppercase tracking-[.2em] text-primary"><span className="size-1.5 rounded-full bg-current" />Team admin / 06</p>
          <h1 className="display max-w-3xl text-7xl font-bold leading-[.98] tracking-[-.065em]">Manage your team.</h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground">Use the deletion PIN you received when the team was created. Deleting a team is permanent and also removes its registrations.</p>
        </div>
      </section>
      <main className="px-8 py-16">
        <form className="mx-auto max-w-xl rounded-3xl border border-foreground/10 bg-card p-8 shadow-sm">
          <div className="space-y-6">
            <label className="block">
              <span className="mb-2 block text-sm font-bold">Team <span className="text-primary">*</span></span>
              <select className="h-12 w-full rounded-xl border border-foreground/15 bg-card px-4 text-sm">
                <option>Byte Sized — 3/4</option><option>Pixel Pioneers — 2/3</option><option>Solo Builder — 1/1</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold">Four-digit deletion PIN <span className="text-primary">*</span></span>
              <input type="password" placeholder="0000" className="h-12 w-full rounded-xl border border-foreground/15 bg-card px-4 text-sm" />
            </label>
            <p className="text-sm leading-6 text-muted-foreground">This action cannot be undone. Team members will need to register again after deletion.</p>
            <button type="button" className="w-full rounded-xl bg-destructive px-5 py-3.5 text-sm font-bold text-destructive-foreground">Delete team</button>
          </div>
        </form>
      </main>
    </div>
  );
}
