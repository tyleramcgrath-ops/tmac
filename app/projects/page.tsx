'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { api, ApiError, type ProjectDTO } from '../lib/client'
import { AppHeader, EmptyState, Field, inputClass, Spinner } from '../lib/ui'
import { PilotBar } from '../lib/PilotBar'
import { useEntryDomain } from '../lib/entry-domain'

export default function ProjectsPage() {
  const router = useRouter()
  const [projects, setProjects] = useState<ProjectDTO[] | null>(null)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  // A website typed on the marketing site arrives here as ?domain=. Rather than
  // showing a list and asking for it again, open that project's Command Center
  // directly — creating the project first if this is a new site.
  const entryDomain = useEntryDomain()
  const [prefill, setPrefill] = useState('')
  const landed = useRef(false)

  async function load() {
    try {
      const { projects } = await api.listProjects()
      setProjects(projects)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load projects.')
      setProjects([])
    }
  }
  useEffect(() => {
    void load()
  }, [])

  useEffect(() => {
    if (!entryDomain || projects === null || landed.current) return
    landed.current = true
    const existing = projects.find((p) => p.domain.toLowerCase() === entryDomain)
    if (existing) {
      router.replace(`/projects/${existing.id}`)
      return
    }
    void (async () => {
      try {
        const { project } = await api.createProject({ name: entryDomain, domain: entryDomain })
        router.replace(`/projects/${project.id}`)
      } catch {
        // Creating it automatically failed (a duplicate, a quota, a bad name).
        // Fall back to the normal flow with the website already filled in, so
        // nothing the visitor typed is lost.
        setPrefill(entryDomain)
        setCreating(true)
      }
    })()
  }, [entryDomain, projects, router])

  // Hold the list back while we are about to replace this page with a project,
  // so an empty-state flash never appears under a redirect in flight.
  const landing = Boolean(entryDomain) && !prefill

  return (
    <>
      <AppHeader />
      <PilotBar />
      <main className="mx-auto max-w-5xl px-5 pb-8 pt-2">
        {projects === null || landing ? (
          <Spinner label={landing ? `Opening ${entryDomain}…` : 'Loading projects…'} />
        ) : (
          <ProjectsInner projects={projects} setProjects={setProjects} error={error} creating={creating} setCreating={setCreating} prefill={prefill} />
        )}
      </main>
    </>
  )
}

function ProjectsInner({ projects, setProjects, error, creating, setCreating, prefill }: { projects: ProjectDTO[]; setProjects: React.Dispatch<React.SetStateAction<ProjectDTO[] | null>>; error: string; creating: boolean; setCreating: (v: boolean) => void; prefill?: string }) {
  const router = useRouter()
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Projects</h1>
          <p className="text-sm text-[var(--rf-muted)]">Each project is a real website you audit and optimize.</p>
        </div>
        <button onClick={() => setCreating(true)} className="rf-btn-primary rounded-lg px-4 py-2 text-sm font-semibold">
          Audit a website
        </button>
      </div>

      {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          detail="Create your first project to run a persistent audit. Your projects are stored server-side and survive logout, refresh, and switching devices."
          action={
            <button onClick={() => setCreating(true)} className="rf-btn-primary rounded-lg px-4 py-2 text-sm font-semibold">
              Audit a website
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`} className="rf-card rf-card-hover block p-4">
              <p className="font-semibold text-white">{p.name}</p>
              <p className="rf-mono text-xs text-[var(--rf-blue-bright)]">{p.domain}</p>
              {p.industry && <p className="mt-1 text-xs text-[var(--rf-muted)]">{p.industry}</p>}
              <p className="mt-2 text-[11px] text-[var(--rf-faint)]">Created {new Date(p.createdAt).toLocaleDateString()}</p>
            </Link>
          ))}
        </div>
      )}

      {creating && (
        <CreateProjectModal
          initialDomain={prefill}
          onClose={() => setCreating(false)}
          onCreated={(p) => {
            setCreating(false)
            setProjects((prev) => [...(prev ?? []), p])
            // Go straight to the project. It has no scan rows yet, so the
            // Command Center opens on "Let's get started", where the size of
            // the first crawl is chosen.
            router.push(`/projects/${p.id}`)
          }}
        />
      )}
    </div>
  )
}

function CreateProjectModal({ onClose, onCreated, initialDomain = '' }: { onClose: () => void; onCreated: (p: ProjectDTO) => void; initialDomain?: string }) {
  const [form, setForm] = useState({ name: '', domain: initialDomain, industry: '', businessProfile: '', notes: '' })
  const [goal, setGoal] = useState('')
  const [locations, setLocations] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  // Everything except the website is optional and starts out of the way. The
  // extra fields still feed the recommendation engine when supplied, so they
  // are collapsed, not deleted.
  const [showDetails, setShowDetails] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const goals = [goal && `Primary conversion goal: ${goal}`, locations && `Target locations: ${locations}`].filter(
        Boolean
      ) as string[]
      const { project } = await api.createProject({
        name: form.name || form.domain,
        domain: form.domain,
        industry: form.industry,
        businessProfile: form.businessProfile,
        notes: form.notes,
        goals,
      })
      onCreated(project)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the project.')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 px-4" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="rf-card max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto p-6"
      >
        <div>
          <h2 className="text-lg font-semibold text-white">Audit a website</h2>
          <p className="mt-1 text-sm text-[var(--rf-muted)]">
            Enter the site and RankForge starts the audit straight away. Nothing else is required.
          </p>
        </div>

        <Field label="Website">
          <input
            required
            autoFocus
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="example.com"
            className={inputClass}
            value={form.domain}
            onChange={(e) => setForm({ ...form, domain: e.target.value })}
          />
        </Field>

        {!showDetails ? (
          <button
            type="button"
            onClick={() => setShowDetails(true)}
            className="text-sm text-[var(--rf-blue-bright)] underline-offset-2 hover:underline"
          >
            Add details (optional)
          </button>
        ) : (
          <div className="space-y-4 border-t border-[var(--rf-card-line)] pt-4">
            <p className="text-xs text-[var(--rf-faint)]">
              Optional. These sharpen the recommendations but are never needed to run an audit.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input placeholder="Acme Inc." className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field label="Industry">
                <input className={inputClass} value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
              </Field>
              <Field label="Primary conversion goal">
                <input placeholder="Book a consultation" className={inputClass} value={goal} onChange={(e) => setGoal(e.target.value)} />
              </Field>
              <Field label="Target locations">
                <input placeholder="Austin, TX" className={inputClass} value={locations} onChange={(e) => setLocations(e.target.value)} />
              </Field>
            </div>
            <Field label="Business model / what they sell">
              <textarea rows={2} className={inputClass} value={form.businessProfile} onChange={(e) => setForm({ ...form, businessProfile: e.target.value })} />
            </Field>
            <Field label="Notes">
              <textarea rows={2} className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Field>
          </div>
        )}

        {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rf-btn-ghost rounded-lg px-4 py-2 text-sm">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rf-btn-primary rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60">
            {saving ? 'Starting…' : 'Start audit'}
          </button>
        </div>
      </form>
    </div>
  )
}
