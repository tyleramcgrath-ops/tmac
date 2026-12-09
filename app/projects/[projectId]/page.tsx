'use client'

// Project workspace entry. A project opens directly in the Command Center —
// there is no onboarding wizard in front of it. A brand-new project (no scan
// rows at all) starts its first audit automatically, so creating a project from
// a URL is the whole setup: enter the site, watch the audit, read the results.
//
// WordPress and Google are optional and live in the dashboard's Setup group, so
// nothing has to be connected before the first audit can run.
//
// All data is server-side and persisted — the dashboard derives its views from
// the latest scan, never from localStorage.

import { use, useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { api, ApiError, type ProjectDTO, type ScanSummary } from '../../lib/client'
import { EmptyState, Spinner } from '../../lib/ui'
import { ProjectDashboard } from './_components/ProjectDashboard'

export default function ProjectDetailPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params)
  const [project, setProject] = useState<ProjectDTO | null>(null)
  const [scans, setScans] = useState<ScanSummary[]>([])
  const [loaded, setLoaded] = useState(false)
  // Decided once, on first load, from the server's own record: a project with
  // no scan rows has never been audited, so run the first one unprompted.
  //
  // This is deliberately "no rows at all", not "no COMPLETED scan". startScan
  // writes a row before the crawl begins and a failure marks that row failed,
  // so a site that cannot be crawled (a hosting firewall, say) is attempted
  // exactly once and never re-attempted on every later visit.
  const [autoStart, setAutoStart] = useState(false)
  const decided = useRef(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const { project, scans } = await api.getProject(projectId)
      setProject(project)
      setScans(scans)
      if (!decided.current) {
        decided.current = true
        setAutoStart(scans.length === 0)
      }
      setLoaded(true)
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setError('Project not found, or you do not have access.')
      else setError(err instanceof ApiError ? err.message : 'Could not load project.')
    }
  }, [projectId])

  useEffect(() => { void load() }, [load])

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-10">
        <EmptyState title="Unavailable" detail={error} action={<Link href="/projects" className="rf-btn-ghost rounded-lg px-4 py-2 text-sm">Back to projects</Link>} />
      </div>
    )
  }
  if (!project || !loaded) return <Spinner label="Loading project…" />

  return <ProjectDashboard project={project} scans={scans} onReload={load} autoStartAudit={autoStart} />
}
