import { useCallback, useEffect, useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Copy, Loader2, Mail, MapPin, Send } from 'lucide-react'
import { SITE } from '../data/site'
import { Reveal, Section } from '../components/Section'
import { SocialLinks } from '../components/SocialLinks'
import { cn } from '../lib/utils'

type Field = 'name' | 'email' | 'message'
type Values = Record<Field, string>
type Errors = Partial<Record<Field, string>>
/** `fallback` = direct delivery failed, so the visitor sends it from their mail app. */
type Status = 'idle' | 'sending' | 'sent' | 'fallback'

const EMPTY: Values = { name: '', email: '', message: '' }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(values: Values): Errors {
  const errors: Errors = {}
  if (values.name.trim().length < 2) errors.name = 'Please tell me your name.'
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (values.message.trim().length < 10) errors.message = 'A short message helps — at least 10 characters.'
  return errors
}

/** Fallback: a mailto: URL, used when the message could not be delivered directly. */
function buildMailto(values: Values, subject?: string): string {
  const body = `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`
  const params = new URLSearchParams({ subject: subject ?? `Website enquiry from ${values.name}`, body })
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  return `mailto:${SITE.email}?${params.toString().replace(/\+/g, '%20')}`
}

interface FieldProps {
  id: Field
  label: string
  type?: 'text' | 'email'
  placeholder: string
  value: string
  error?: string
  rows?: number
  onChange: (value: string) => void
  onBlur: () => void
  inputRef?: React.RefObject<HTMLInputElement | null>
  textAreaRef?: React.RefObject<HTMLTextAreaElement | null>
}

/** Labelled input with an animated validation message. */
function Field({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  error,
  rows,
  onChange,
  onBlur,
  inputRef,
  textAreaRef,
}: FieldProps) {
  const reduceMotion = useReducedMotion()
  const shared = {
    id,
    name: id,
    value,
    placeholder,
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    onBlur,
    className: cn(
      'w-full rounded-2xl border bg-ink-950/60 px-4 py-3 text-sm text-paper placeholder:text-faint transition-colors',
      error
        ? 'border-red-400/70 focus-visible:outline-red-400'
        : 'border-white/10 hover:border-white/20 focus-visible:border-accent',
    ),
  }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
        {label}
      </label>

      {rows ? (
        <textarea
          {...shared}
          ref={textAreaRef}
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
          className={cn(shared.className, 'resize-y')}
        />
      ) : (
        <input
          {...shared}
          ref={inputRef}
          type={type}
          autoComplete={id === 'email' ? 'email' : 'name'}
          onChange={(event) => onChange(event.target.value)}
        />
      )}

      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-2 text-xs text-red-300"
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/** Contact: details on the left, a validated form on the right. */
export function Contact() {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [subject, setSubject] = useState<string | undefined>(undefined)
  const [copied, setCopied] = useState<'email' | 'message' | null>(null)
  const [honeypot, setHoneypot] = useState('')

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const setField = (field: Field, value: string) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (touched[field]) setErrors(validate(next))
  }

  const blurField = (field: Field) => {
    setTouched((current) => ({ ...current, [field]: true }))
    setErrors(validate(values))
  }

  // Other sections (e.g. Research → "Request the full text") can pre-fill the form.
  useEffect(() => {
    const onPrefill = (event: Event) => {
      const detail = (event as CustomEvent<{ subject?: string; message?: string }>).detail
      if (!detail) return
      setStatus('idle')
      setSubject(detail.subject)
      if (detail.message) setValues((current) => ({ ...current, message: detail.message ?? current.message }))
      window.setTimeout(() => messageRef.current?.focus(), 450)
    }
    window.addEventListener('contact:prefill', onPrefill)
    return () => window.removeEventListener('contact:prefill', onPrefill)
  }, [])

  const copy = useCallback(async (text: string, what: 'email' | 'message') => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(what)
      window.setTimeout(() => setCopied(null), 2000)
    } catch {
      // Clipboard can be blocked; nothing to recover from, so stay silent.
    }
  }, [])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setTouched({ name: true, email: true, message: true })

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name) nameRef.current?.focus()
      else if (nextErrors.email) emailRef.current?.focus()
      else messageRef.current?.focus()
      return
    }

    setStatus('sending')

    // Bots that fill the hidden field get a success screen but no message.
    if (honeypot) {
      setStatus('sent')
      return
    }

    try {
      // Give up after 15 seconds so the visitor is never left waiting.
      let timer = 0
      const timeout = new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('timeout')), 15000)
      })

      await Promise.race([
        emailjs.send(
          SITE.emailjs.serviceId,
          SITE.emailjs.templateId,
          {
            from_name: values.name.trim(),
            name: values.name.trim(),
            email: values.email.trim(),
            reply_to: values.email.trim(),
            message: values.message.trim(),
            subject: subject ?? `Website enquiry from ${values.name.trim()}`,
            to_name: SITE.name,
            to_email: SITE.email,
          },
          { publicKey: SITE.emailjs.publicKey },
        ),
        timeout,
      ])
      window.clearTimeout(timer)

      setStatus('sent')
    } catch {
      // Delivery failed: hand the message to the visitor's mail app instead.
      setStatus('fallback')
    }
  }

  const reset = () => {
    setValues(EMPTY)
    setErrors({})
    setTouched({})
    setSubject(undefined)
    setStatus('idle')
  }

  return (
    <Section
      id="contact"
      index="06"
      eyebrow="Contact"
      title="Let’s connect."
      description="Commissions, collaborations, research, or simply a conversation about medicine and photography — the inbox is open."
      className="border-t border-white/[0.06]"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Details */}
        <div className="lg:col-span-5">
          <Reveal>
            <div className="glass rounded-3xl p-6 sm:p-7">
              <p className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase">Direct</p>

              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-faint uppercase">Email</p>
                    <div className="mt-1 flex items-start gap-2">
                      <a
                        href={`mailto:${SITE.email}`}
                        className="min-w-0 font-mono text-[13px] leading-relaxed break-all text-paper transition-colors hover:text-accent"
                      >
                        {SITE.email}
                      </a>
                      <button
                        type="button"
                        onClick={() => copy(SITE.email, 'email')}
                        aria-label="Copy email address"
                        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-muted transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        {copied === 'email' ? (
                          <Check className="h-3.5 w-3.5 text-accent" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                <p aria-live="polite" className="sr-only">
                  {copied === 'email' ? 'Email address copied' : ''}
                </p>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] text-faint uppercase">Location</p>
                    <p className="mt-1 text-sm text-paper">{SITE.location}</p>
                    <p className="font-mono text-[11px] tracking-[0.1em] text-faint">{SITE.coordinates}</p>
                  </div>
                </div>
              </div>

              <div className="mt-7 border-t border-white/[0.07] pt-5">
                <p className="mb-2 font-mono text-[11px] tracking-[0.2em] text-faint uppercase">Elsewhere</p>
                <SocialLinks variant="list" className="-mx-3" />
              </div>
            </div>
          </Reveal>
        </div>

        {/* Form */}
        <div className="lg:col-span-7">
          <Reveal delay={0.08}>
            <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {status === 'sent' || status === 'fallback' ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="flex min-h-[22rem] flex-col items-center justify-center text-center"
                    role="status"
                    aria-live="polite"
                  >
                    {status === 'sent' ? (
                      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 text-accent" aria-hidden="true">
                        <motion.circle
                          cx="32"
                          cy="32"
                          r="29"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          initial={{ pathLength: 0, opacity: 0.3 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                        <motion.path
                          d="M20 33.5l8 8 16-17"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.45, delay: 0.35, ease: 'easeOut' }}
                        />
                      </motion.svg>
                    ) : (
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
                        <Mail className="h-7 w-7" />
                      </span>
                    )}

                    <h3 className="mt-5 font-display text-2xl font-medium tracking-tight text-paper">
                      {status === 'sent'
                        ? `Thanks, ${values.name.trim().split(' ')[0] || 'friend'}.`
                        : `Almost there, ${values.name.trim().split(' ')[0] || 'friend'}.`}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                      {status === 'sent' ? (
                        <>
                          Your message has been sent to my inbox. I’ll reply to{' '}
                          <span className="text-paper">{values.email.trim()}</span> soon.
                        </>
                      ) : (
                        <>
                          I couldn’t deliver that directly, so your mail app has the message ready instead — just press
                          send.
                        </>
                      )}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      {status === 'fallback' ? (
                        <a
                          href={buildMailto(values, subject)}
                          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-[#04201d] transition-colors hover:bg-[#6be4d4]"
                        >
                          <Mail className="h-4 w-4" />
                          Open mail app
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => copy(values.message, 'message')}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/14 px-5 py-2.5 text-sm text-paper transition-colors hover:border-accent/60 hover:text-accent"
                      >
                        {copied === 'message' ? (
                          <Check className="h-4 w-4 text-accent" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        {copied === 'message' ? 'Copied' : 'Copy message'}
                      </button>
                      <button
                        type="button"
                        onClick={reset}
                        className="cursor-pointer px-3 py-2 text-sm text-muted underline-offset-4 transition-colors hover:text-paper hover:underline"
                      >
                        Send another
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Field
                        id="name"
                        label="Name"
                        placeholder="Your name"
                        value={values.name}
                        error={errors.name}
                        onChange={(value) => setField('name', value)}
                        onBlur={() => blurField('name')}
                        inputRef={nameRef}
                      />
                      <Field
                        id="email"
                        label="Email"
                        type="email"
                        placeholder="you@example.com"
                        value={values.email}
                        error={errors.email}
                        onChange={(value) => setField('email', value)}
                        onBlur={() => blurField('email')}
                        inputRef={emailRef}
                      />
                    </div>

                    <Field
                      id="message"
                      label="Message"
                      placeholder="What would you like to talk about?"
                      value={values.message}
                      error={errors.message}
                      rows={5}
                      onChange={(value) => setField('message', value)}
                      onBlur={() => blurField('message')}
                      textAreaRef={messageRef}
                    />

                    {/* Honeypot — hidden from people, tempting to bots. */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="company">Company</label>
                      <input
                        id="company"
                        name="company"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(event) => setHoneypot(event.target.value)}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <p className="text-xs text-faint">Replies usually within a couple of days.</p>
                      <button
                        type="submit"
                        disabled={status === 'sending'}
                        className="sheen inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-[#04201d] transition-all duration-300 hover:bg-[#6be4d4] hover:shadow-[0_0_40px_-8px_rgba(79,216,198,0.7)] disabled:cursor-wait disabled:opacity-70"
                      >
                        {status === 'sending' ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Sending…
                          </>
                        ) : (
                          <>
                            Send message
                            <Send className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  )
}
