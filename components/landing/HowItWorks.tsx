import RouteMap from "./RouteMap";

/** "How it works": the seller → hub → buyer route map. */
export default function HowItWorks() {
  return (
    <div className="mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pb-6 pt-20 md:px-10">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] opacity-75">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
            How it works
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.2rem,5vw,4.4rem)] uppercase leading-[0.9]">
            Two ends. One safe middle.
          </h2>
        </div>
        <p className="hidden max-w-sm text-sm opacity-80 md:block md:text-base">
          Every trade runs through the middle: the money waits in escrow, the goods are checked, and nobody is paid until the deal is done.
        </p>
      </div>
      {/* sized so the map and its steps fit on one screen */}
      <div className="mx-auto mt-3 w-full max-w-[min(100%,calc((100svh-290px)*0.667))] md:mt-4 md:max-w-[min(100%,calc((100svh-300px)*2.3))]">
        <RouteMap />
      </div>
    </div>
  );
}
