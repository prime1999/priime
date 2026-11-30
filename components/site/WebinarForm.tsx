"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { PiCheckCircleDuotone, PiWhatsappLogoDuotone } from "react-icons/pi";
import { site } from "@/data/site";
import { countryNames } from "@/lib/countries";
import { greetingName, whatsAppLink } from "@/lib/whatsapp";

const w = site.webinar;

const field =
  "w-full rounded-md border border-white/12 bg-white/[0.05] px-3 py-2 text-sm outline-none transition-colors placeholder:text-fog/35 focus:border-sun/70 focus:bg-white/[0.08]";

type Errors = Record<string, string>;
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "done"; emailed: boolean; newsletter: string }
  | { kind: "error"; message: string };

const ALL = "all";

/** The webinar registration questionnaire. Used in the Webinar app and on the /webinar page. */
export default function WebinarForm() {
  const countries = useMemo(countryNames, []);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [level, setLevel] = useState("");
  const [experience, setExperience] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [expectations, setExpectations] = useState("");
  const [heardFrom, setHeardFrom] = useState("");
  const [heardFromOther, setHeardFromOther] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const allTopics = w.topics.map((t) => t.id);
  const topicsAll = allTopics.every((id) => topics.includes(id));

  const toggleTopic = (id: string) => {
    if (id === ALL) return setTopics(topicsAll ? [] : allTopics);
    setTopics((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (fullName.trim().length < 2) e.fullName = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()))
      e.email = "That email doesn't look right.";
    if (phone.trim() && !/^[+\d][\d\s().-]{5,}$/.test(phone.trim()))
      e.phone = "Enter a valid phone number, or leave it empty.";
    if (!country.trim()) e.country = "Choose your country.";
    if (!level) e.level = "Choose the option that describes you.";
    if (!experience) e.experience = "Choose how long you've been programming.";
    if (!heardFrom) e.heardFrom = "Tell us how you heard about the webinar.";
    if (heardFrom === "other" && !heardFromOther.trim())
      e.heardFromOther = "Tell us where you heard about the webinar.";
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Jump to the first problem so it is never hidden below the fold.
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>("[data-invalid='true']")?.focus(),
      );
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/webinar/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          country,
          level,
          experience,
          topics,
          expectations,
          heardFrom,
          heardFromOther,
          newsletter,
          hp: trap,
        }),
      });
      const data = await res.json();
      if (res.ok)
        return setStatus({
          kind: "done",
          emailed: !!data.emailed,
          newsletter: data.newsletter ?? "no",
        });
      if (data.fields) setErrors(data.fields);
      setStatus({
        kind: "error",
        message:
          data.error === "rate_limited"
            ? "Too many tries. Please wait a while and try again."
            : data.error === "not_configured"
              ? "Registration isn't connected yet. Please check back soon."
              : data.error === "invalid"
                ? "Please fix the highlighted answers."
                : "Something went wrong. Please try again.",
      });
    } catch {
      setStatus({ kind: "error", message: "No connection. Please try again." });
    }
  };

  if (status.kind === "done") {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 px-4 py-10 text-center"
      >
        <PiCheckCircleDuotone className="size-14 text-sun" />
        <h2 className="font-display text-2xl font-semibold">
          You're registered
        </h2>
        <div className="max-w-sm text-sm leading-relaxed text-fog/75">
          <p>
            {w.name} runs {w.dates}.
          </p>
          {status.emailed ? (
            <>
              <p className="mt-2">
                A confirmation is on its way to {email.trim()}. Joining
                instructions and reminders will follow at that address.
              </p>
              <p className="mt-2">you can join the whatsapp group here.</p>
            </>
          ) : (
            <>
              <p className="mt-2">
                We'll email the joining instructions and reminders to the
                address you gave.
              </p>
              <p className="mt-2">you can join the whatsapp group here.</p>
            </>
          )}
        </div>
        <a
          href={whatsAppLink(
            w.whatsappNumber,
            w.whatsappMessage.replace("{name}", greetingName(fullName)),
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-3d mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold cursor-pointer"
        >
          <PiWhatsappLogoDuotone className="size-5" /> Continue on WhatsApp
        </a>
        {status.newsletter === "subscribed" && (
          <p className="text-sm text-fog/60">
            You're also subscribed to the Priime newsletter.
          </p>
        )}
        {status.newsletter === "failed" && (
          <p className="text-sm text-fog/60">
            Your newsletter signup didn't go through. Your webinar registration
            is safe; you can subscribe again from the Newsletter app.
          </p>
        )}
      </div>
    );
  }

  const invalid = (name: string) =>
    errors[name]
      ? {
          "data-invalid": true,
          "aria-invalid": true,
          "aria-describedby": `err-${name}`,
        }
      : {};

  return (
    <form onSubmit={submit} noValidate className="space-y-7 p-5 @xl:p-7">
      <header>
        <h1 className="font-display text-2xl font-semibold leading-tight @xl:text-3xl">
          {w.name}
        </h1>
        <p className="mt-1 text-sm text-fog/60">
          {w.host} webinar · {w.dates} · {w.format} · {w.price}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fog/75">{w.intro}</p>
      </header>

      {/* a hidden field only bots fill in */}
      <input
        value={trap}
        onChange={(e) => setTrap(e.target.value)}
        name="hp_check_field"
        id="hp_check_field"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        data-lpignore="true"
        data-1p-ignore
        aria-hidden
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <Section title="Personal information">
        <Field
          label="Full name"
          name="fullName"
          required
          error={errors.fullName}
        >
          <input
            className={field}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            {...invalid("fullName")}
          />
        </Field>
        <Field label="Email address" name="email" required error={errors.email}>
          <input
            className={field}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            {...invalid("email")}
          />
        </Field>
        <Field
          label="WhatsApp / phone number"
          name="phone"
          error={errors.phone}
        >
          <input
            className={field}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
            placeholder="+234 ..."
            {...invalid("phone")}
          />
        </Field>
        <Field label="Country" name="country" required error={errors.country}>
          <input
            className={field}
            list="webinar-countries"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            autoComplete="country-name"
            placeholder="Start typing to search"
            {...invalid("country")}
          />
          <datalist id="webinar-countries">
            {countries.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
      </Section>

      <Section title="About you">
        <Choice
          legend="Which of these best describes you?"
          name="level"
          required
          error={errors.level}
          options={w.levels}
          value={level}
          onPick={setLevel}
        />
        <Choice
          legend="How long have you been involved in programming?"
          name="experience"
          required
          error={errors.experience}
          options={w.experience}
          value={experience}
          onPick={setExperience}
        />
      </Section>

      <Section title="Your expectations">
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">
            Which of these topics interests you the most?{" "}
            <span className="font-normal text-fog/50">Pick any</span>
          </legend>
          {[...w.topics, { id: ALL, label: "All of the above." }].map((t) => (
            <label
              key={t.id}
              className="flex cursor-pointer items-start gap-2.5 text-sm"
            >
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-[var(--sun)]"
                checked={t.id === ALL ? topicsAll : topics.includes(t.id)}
                onChange={() => toggleTopic(t.id)}
              />
              <span>{t.label}</span>
            </label>
          ))}
        </fieldset>
        <Field
          label="What do you hope to gain from this webinar?"
          name="expectations"
          hint="Optional"
        >
          <textarea
            className={`${field} min-h-24 resize-y`}
            value={expectations}
            onChange={(e) => setExpectations(e.target.value)}
            maxLength={1000}
          />
        </Field>
      </Section>

      <Section title="How you heard about us">
        <Choice
          legend={`How did you hear about ${w.name}?`}
          name="heardFrom"
          required
          error={errors.heardFrom}
          options={w.sources}
          value={heardFrom}
          onPick={setHeardFrom}
        />
        {heardFrom === "other" && (
          <Field
            label="Please tell us where you heard about the webinar."
            name="heardFromOther"
            required
            error={errors.heardFromOther}
          >
            <input
              className={field}
              value={heardFromOther}
              onChange={(e) => setHeardFromOther(e.target.value)}
              maxLength={200}
              {...invalid("heardFromOther")}
            />
          </Field>
        )}
      </Section>

      <Section title="Stay connected with Priime">
        <label className="flex cursor-pointer items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-[var(--sun)]"
            checked={newsletter}
            onChange={(e) => setNewsletter(e.target.checked)}
          />
          <span>
            <span className="font-medium">
              Yes, I'd like to receive the Priime newsletter.
            </span>
            <span className="mt-1 block text-fog/60">
              {w.newsletterConsent}
            </span>
          </span>
        </label>
        <p className="text-xs text-fog/50">
          Registration emails (confirmation, joining instructions, reminders)
          reach you either way.
        </p>
      </Section>

      <div className="space-y-3">
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="btn-3d h-11 w-full rounded-lg px-6 text-sm font-semibold disabled:opacity-60"
        >
          {status.kind === "sending" ? "Registering..." : "Register for free"}
        </button>
        {status.kind === "error" && (
          <p role="alert" className="text-sm text-[#ffb4a3]">
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="border-b border-white/10 pb-2 font-display text-lg font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  name,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  name: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">
        {label}
        {required ? (
          <span className="text-sun"> *</span>
        ) : (
          <span className="font-normal text-fog/50"> {hint ?? "Optional"}</span>
        )}
      </span>
      {children}
      {error && (
        <span
          id={`err-${name}`}
          role="alert"
          className="mt-1 block text-xs text-[#ffb4a3]"
        >
          {error}
        </span>
      )}
    </label>
  );
}

function Choice({
  legend,
  name,
  required,
  error,
  options,
  value,
  onPick,
}: {
  legend: string;
  name: string;
  required?: boolean;
  error?: string;
  options: { id: string; label: string }[];
  value: string;
  onPick: (id: string) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">
        {legend}
        {required && <span className="text-sun"> *</span>}
      </legend>
      {options.map((o, i) => (
        <label
          key={o.id}
          className="flex cursor-pointer items-start gap-2.5 text-sm"
        >
          <input
            type="radio"
            name={name}
            className="mt-0.5 size-4 accent-[var(--sun)]"
            checked={value === o.id}
            onChange={() => onPick(o.id)}
            {...(i === 0 && error
              ? { "data-invalid": true, "aria-invalid": true }
              : {})}
          />
          <span>{o.label}</span>
        </label>
      ))}
      {error && (
        <p role="alert" className="text-xs text-[#ffb4a3]">
          {error}
        </p>
      )}
    </fieldset>
  );
}
