"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, useTransition } from "react";
import { confirmJoin, sendJoinCode } from "@/app/actions";
import { CATEGORY_CHOICES, PAIN_CHOICES, ROLE_CHOICES, type JoinRole } from "@/lib/join";

/*
 * The join flow: one question at a time. We start with the visitor's problem,
 * answer it, and only then ask for a name and a phone number (checked by OTP).
 * The waitlist entry is saved only after the code is confirmed.
 */

type Step = "role" | "category" | "pain" | "fix" | "name" | "phone" | "code" | "done";
const ORDER: Step[] = ["role", "category", "pain", "fix", "name", "phone", "code", "done"];
const RESEND_S = 45;

const MOSS = "#365004";
const FLAX = "#EDE383";

function ArrowRight() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Primary({ children, disabled, onClick, type = "button" }: { children: React.ReactNode; disabled?: boolean; onClick?: () => void; type?: "button" | "submit" }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-13 min-h-12 w-full items-center justify-center gap-2 rounded-full px-7 text-base font-semibold transition-transform duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 sm:w-auto"
      style={{ backgroundColor: MOSS, color: FLAX }}
    >
      {children}
    </button>
  );
}

const field =
  "h-14 w-full rounded-2xl border-2 border-[#365004]/30 bg-white/60 px-5 text-lg text-[#10170A] outline-none placeholder:text-[#10170A]/35 focus:border-[#365004] focus:bg-white";

export default function JoinFlow({ variant = "inline", onDone }: { variant?: "inline" | "modal"; onDone?: () => void }) {
  const [step, setStep] = useState<Step>("role");
  const [dir, setDir] = useState(1);
  const [role, setRole] = useState<JoinRole | null>(null);
  const [category, setCategory] = useState("");
  const [pain, setPain] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string>();
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [result, setResult] = useState<{ position: number; firstName: string; returning: boolean }>();
  const [pending, start] = useTransition();
  const honeypot = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  function go(next: Step) {
    setError("");
    setDir(ORDER.indexOf(next) >= ORDER.indexOf(step) ? 1 : -1);
    setStep(next);
  }

  function back() {
    const prev: Partial<Record<Step, Step>> = { category: "role", pain: "category", fix: "pain", name: "fix", phone: "name", code: "phone" };
    if (prev[step]) go(prev[step]!);
  }

  function requestCode() {
    setError("");
    start(async () => {
      const r = await sendJoinCode(phone, honeypot.current?.value);
      if (!r.ok) return setError(r.error);
      setDevCode(r.devCode);
      setCooldown(RESEND_S);
      setCode("");
      if (step !== "code") go("code");
    });
  }

  function confirm() {
    setError("");
    start(async () => {
      const r = await confirmJoin({ role: role ?? "", category, pain, name, phone, code });
      if (!r.ok) {
        setError(r.error);
        if (r.step && r.step !== "code") go(r.step);
        return;
      }
      setResult(r);
      go("done");
      try {
        localStorage.setItem("ag_join", "done");
      } catch {}
    });
  }

  const painChoice = role ? PAIN_CHOICES[role].find((p) => p.key === pain) : undefined;
  const categoryChoice = role ? CATEGORY_CHOICES[role].find((c) => c.key === category) : undefined;
  const visual = categoryChoice?.image ?? ROLE_CHOICES.find((r) => r.key === role)?.image ?? "/images/products/palm-fruits.webp";
  const progress = Math.round((ORDER.indexOf(step) / (ORDER.length - 1)) * 100);
  const firstName = name.trim().split(/\s+/)[0];

  return (
    <div className={`grid overflow-hidden text-[#10170A] ${variant === "modal" ? "h-full md:grid-cols-[0.8fr_1.2fr]" : "rounded-[2rem] bg-[#F8F4D8] md:grid-cols-[0.8fr_1.2fr]"}`}>
      {/* picture follows the visitor's answers */}
      <div className="relative hidden overflow-hidden md:block" style={{ backgroundColor: MOSS }}>
        <AnimatePresence mode="popLayout">
          <motion.div
            key={visual}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-8"
          >
            <Image quality={90} src={visual} alt="" fill sizes="30vw" className="object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.4)]" />
          </motion.div>
        </AnimatePresence>
        <p className="absolute bottom-6 left-6 right-6 font-[family-name:var(--font-display)] text-3xl uppercase leading-none" style={{ color: FLAX }}>
          {step === "done" ? "See you at launch." : "Farm to buyer. No middlemen."}
        </p>
      </div>

      <div className={`flex min-h-[460px] flex-col p-6 md:p-10 ${variant === "modal" ? "bg-[#F8F4D8]" : ""}`}>
        {/* progress */}
        <div className={`flex items-center gap-3 ${variant === "modal" ? "pr-12" : ""}`}>
          {step !== "role" && step !== "done" ? (
            <button type="button" onClick={back} className="inline-flex h-9 items-center gap-1 rounded-full px-2 text-sm font-semibold opacity-70 hover:opacity-100" aria-label="Back">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              Back
            </button>
          ) : (
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">Early access · Nigeria</span>
          )}
          <div className="ml-auto h-1.5 w-28 overflow-hidden rounded-full bg-[#365004]/15" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progress">
            <motion.div className="h-full rounded-full" style={{ backgroundColor: MOSS }} animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>

        <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

        <div className="relative mt-6 flex-1">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ x: dir * 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: dir * -40, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === "role" && (
                <>
                  <h3 className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] uppercase leading-[0.95]">What brings you here?</h3>
                  <p className="mt-2 opacity-70">Two taps and we&apos;ll show you how we fix the hardest part of your trade.</p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {ROLE_CHOICES.map((c) => (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => {
                          if (c.key !== role) {
                            setCategory("");
                            setPain("");
                          }
                          setRole(c.key);
                          go("category");
                        }}
                        className={`group rounded-3xl border-2 p-5 text-left transition hover:-translate-y-0.5 hover:border-[#365004] ${role === c.key ? "border-[#365004] bg-white" : "border-[#365004]/20 bg-white/50"}`}
                      >
                        <span className="flex items-center justify-between font-[family-name:var(--font-display)] text-2xl uppercase">
                          {c.label}
                          <span className="opacity-40 transition group-hover:translate-x-1 group-hover:opacity-100"><ArrowRight /></span>
                        </span>
                        <span className="mt-1 block text-sm opacity-70">{c.hint}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === "category" && role && (
                <>
                  <h3 className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] uppercase leading-[0.95]">
                    {role === "SELLER" ? "What do you sell?" : "What do you buy?"}
                  </h3>
                  <div className="mt-6 grid gap-3">
                    {CATEGORY_CHOICES[role].map((c) => (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => {
                          setCategory(c.key);
                          go("pain");
                        }}
                        className={`flex items-center gap-4 rounded-3xl border-2 p-3 pr-5 text-left transition hover:-translate-y-0.5 hover:border-[#365004] ${category === c.key ? "border-[#365004] bg-white" : "border-[#365004]/20 bg-white/50"}`}
                      >
                        {c.image && (
                          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#365004]/10">
                            <Image quality={90} src={c.image} alt="" fill sizes="64px" className="object-contain p-1.5" />
                          </span>
                        )}
                        <span className="flex-1">
                          <span className="flex items-center gap-2 text-lg font-semibold">
                            {c.label}
                            {c.soon && <span className="rounded-full border border-current px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] opacity-70">Coming soon</span>}
                          </span>
                          <span className="block text-sm opacity-65">{c.hint}</span>
                        </span>
                        <ArrowRight />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === "pain" && role && (
                <>
                  <h3 className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] uppercase leading-[0.95]">
                    What&apos;s the hardest part right now?
                  </h3>
                  <p className="mt-2 opacity-70">Pick the one that costs you the most.</p>
                  <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {PAIN_CHOICES[role].map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => {
                          setPain(p.key);
                          go("fix");
                        }}
                        className={`rounded-2xl border-2 px-4 py-4 text-left font-semibold transition hover:-translate-y-0.5 hover:border-[#365004] ${pain === p.key ? "border-[#365004] bg-white" : "border-[#365004]/20 bg-white/50"}`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === "fix" && painChoice && (
                <>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">
                    You said: {painChoice.label.toLowerCase()}
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] uppercase leading-[0.95]">{painChoice.fixTitle}</h3>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed">{painChoice.fix}</p>
                  <div className="mt-6 rounded-3xl p-5" style={{ backgroundColor: MOSS, color: FLAX }}>
                    <p className="text-sm opacity-85">
                      {categoryChoice?.soon
                        ? "We're opening palm first and adding more crops after. Join now and you'll be first when yours opens."
                        : `We open with ${categoryChoice?.label.toLowerCase()} first. Early members get in before the public.`}
                    </p>
                  </div>
                  <div className="mt-6">
                    <Primary onClick={() => go("name")}>
                      Save my place <ArrowRight />
                    </Primary>
                  </div>
                </>
              )}

              {step === "name" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (name.trim().length < 2) return setError("Tell us your name.");
                    go("phone");
                  }}
                >
                  <h3 className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] uppercase leading-[0.95]">What should we call you?</h3>
                  <label htmlFor="join-name" className="mt-2 block opacity-70">Your name, so we know who we&apos;re talking to when we reach out.</label>
                  <input id="join-name" autoFocus autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="e.g. Ada Nwosu" className={`${field} mt-6`} />
                  <div className="mt-5">
                    <Primary type="submit" disabled={name.trim().length < 2}>
                      Continue <ArrowRight />
                    </Primary>
                  </div>
                </form>
              )}

              {step === "phone" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    requestCode();
                  }}
                >
                  <h3 className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] uppercase leading-[0.95]">
                    {firstName ? `${firstName}, where do we text you?` : "Where do we text you?"}
                  </h3>
                  <label htmlFor="join-phone" className="mt-2 block opacity-70">
                    {role === "SELLER" ? "We'll text you when buyers are ready for your goods." : "We'll text you the day verified listings go live."} We send a 6-digit code first, so no one can sign up with your number.
                  </label>
                  <div className="mt-6 flex items-center gap-2">
                    <span className="flex h-14 items-center rounded-2xl border-2 border-[#365004]/20 bg-white/40 px-4 text-lg" aria-hidden>🇳🇬</span>
                    <input id="join-phone" autoFocus type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0803 123 4567" className={field} />
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <Primary type="submit" disabled={pending || phone.replace(/\D/g, "").length < 10}>
                      {pending ? "Sending…" : <>Text me a code <ArrowRight /></>}
                    </Primary>
                    <p className="flex items-center gap-1.5 text-xs opacity-65">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>
                      Never shown to other users. No spam.
                    </p>
                  </div>
                </form>
              )}

              {step === "code" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    confirm();
                  }}
                >
                  <h3 className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] uppercase leading-[0.95]">Enter the code</h3>
                  <label htmlFor="join-code" className="mt-2 block opacity-70">
                    We sent a 6-digit code to <strong>{phone}</strong>.{" "}
                    <button type="button" onClick={() => go("phone")} className="font-semibold underline underline-offset-4">Change number</button>
                  </label>
                  <input
                    id="join-code"
                    autoFocus
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="\d{6}"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="••••••"
                    className={`${field} mt-6 max-w-xs text-center font-mono text-2xl tracking-[0.5em]`}
                  />
                  {devCode && <p className="mt-2 font-mono text-xs opacity-60">Dev mode, code: {devCode}</p>}
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <Primary type="submit" disabled={pending || code.length !== 6}>
                      {pending ? "Checking…" : <>Join the waitlist <ArrowRight /></>}
                    </Primary>
                    <button type="button" disabled={cooldown > 0 || pending} onClick={requestCode} className="text-sm font-semibold underline underline-offset-4 disabled:no-underline disabled:opacity-50">
                      {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                    </button>
                  </div>
                </form>
              )}

              {step === "done" && result && role && (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">{result.returning ? "Welcome back" : "You're in"}</p>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.2rem,4.6vw,3.6rem)] uppercase leading-[0.92]">
                    {result.firstName}, you&apos;re N°{result.position} in line.
                  </h3>
                  <p className="mt-3 max-w-lg text-lg">
                    {role === "SELLER" ? "Among sellers" : "Among buyers"}
                    {categoryChoice && !categoryChoice.soon ? ` of ${categoryChoice.label.toLowerCase()}` : ""} waiting for launch. We&apos;ve texted you a confirmation.
                  </p>
                  <ol className="mt-6 grid gap-3">
                    {(role === "SELLER"
                      ? ["We call you to check your ID and farm or mill details.", "You're verified before launch, so you can list on day one.", "Buyers pay into escrow and you're paid on delivery."]
                      : ["We text you the day verified listings go live.", "Compare grade, FFA and price across sellers.", "Pay into escrow; the seller is paid only when you confirm delivery."]
                    ).map((t, i) => (
                      <li key={t} className="flex items-start gap-3">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold" style={{ backgroundColor: MOSS, color: FLAX }}>{i + 1}</span>
                        <span className="pt-0.5">{t}</span>
                      </li>
                    ))}
                  </ol>
                  {onDone && (
                    <div className="mt-7">
                      <Primary onClick={onDone}>Back to the site</Primary>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-2xl bg-[#C9402A]/12 px-4 py-3 text-sm font-semibold text-[#9b2c1b]">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
