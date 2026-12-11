// Departments, capabilities, and the matrix that binds them.
//
// One rule governs this file: a capability is granted to a DEPARTMENT, never
// to a person. Adding somebody to the system is choosing their department;
// nobody carries a permission their department does not have. That is what
// makes the access matrix on /console/access a complete and truthful answer
// to "who can see this?" rather than a summary that drifts from reality.

export const DEPARTMENTS = [
  'marketing',
  'slm',
  'security',
  'finance',
  'leadership',
  'admin',
] as const

export type Department = (typeof DEPARTMENTS)[number]

export type Capability =
  // Reading intelligence
  | 'intel.read'        // competitor and market records
  | 'search.read'       // rankings, citations, volatility
  | 'rollup.read'       // the single-screen rollup
  // Acting on it
  | 'change.propose'    // draft a change to a live site
  | 'change.approve'    // approve a proposed change for publication
  | 'change.publish'    // push the approved change to the live site
  // Oversight
  | 'audit.read'        // the full audit trail
  | 'posture.read'      // security posture: headers, secrets, data flow
  | 'cost.read'         // spend, credits, cost per tool
  | 'users.manage'      // create, suspend and re-department accounts

export const DEPARTMENT_META: Record<
  Department,
  { label: string; blurb: string; accent: string }
> = {
  marketing: {
    label: 'Marketing',
    blurb:
      'Runs the day-to-day programme. Reads every signal the system produces and drafts the work that comes out of it, but cannot publish to a live site alone.',
    accent: 'brand',
  },
  slm: {
    label: 'Service Line Marketing',
    blurb:
      'Owns a service line. Approves the changes that touch its pages, which is the gate between a proposal and anything reaching a live site.',
    accent: 'olive',
  },
  security: {
    label: 'Security',
    blurb:
      'Reviews the system rather than the marketing. Full read of the audit trail and the security posture; deliberately no access to propose or publish anything.',
    accent: 'signal',
  },
  finance: {
    label: 'Finance',
    blurb:
      'Sees what the programme costs and what it returned. Spend per tool, credit burn and measured outcomes, without access to client content.',
    accent: 'olive',
  },
  leadership: {
    label: 'Leadership',
    blurb:
      'Reads the rollup and the outcomes. Can approve across service lines when an SLM is unavailable, and sees cost alongside result.',
    accent: 'brand',
  },
  admin: {
    label: 'Administration',
    blurb:
      'Manages accounts and departments. Holds no intelligence access of its own: an administrator can grant access without being able to read the data.',
    accent: 'signal',
  },
}

/**
 * The matrix. This constant IS the access control policy; the pages that
 * render it read from here rather than restating it, so the documentation
 * cannot drift away from what the server actually enforces.
 *
 * Two deliberate asymmetries worth defending in a review:
 *
 *  1. No department holds both `change.approve` and `change.publish` for its
 *     own proposals. Publication is mechanical and happens only after a
 *     separate party approves. Marketing proposes, SLM approves, the system
 *     publishes.
 *  2. `admin` can manage users but reads no intelligence, and `security`
 *     reads everything but changes nothing. Neither can quietly act on the
 *     data it can reach.
 */
export const MATRIX: Record<Department, Capability[]> = {
  marketing: ['intel.read', 'search.read', 'rollup.read', 'change.propose'],
  slm: ['intel.read', 'search.read', 'rollup.read', 'change.propose', 'change.approve'],
  security: ['rollup.read', 'audit.read', 'posture.read'],
  finance: ['rollup.read', 'cost.read'],
  leadership: ['intel.read', 'search.read', 'rollup.read', 'change.approve', 'cost.read'],
  admin: ['users.manage', 'audit.read'],
}

export const CAPABILITY_META: Record<Capability, { label: string; detail: string }> = {
  'intel.read': {
    label: 'Read market intelligence',
    detail: 'Competitor records, market movement and the research behind them.',
  },
  'search.read': {
    label: 'Read search and AI visibility',
    detail: 'Rankings, AI Overview citations and algorithm volatility.',
  },
  'rollup.read': {
    label: 'Read the rollup',
    detail: 'The single-screen summary. Numbers only, no underlying client content.',
  },
  'change.propose': {
    label: 'Propose a change',
    detail: 'Draft an edit to a live page. Drafting is not publishing.',
  },
  'change.approve': {
    label: 'Approve a change',
    detail: 'Release a proposal for publication. The gate before anything goes live.',
  },
  'change.publish': {
    label: 'Publish to a live site',
    detail:
      'Held by no human department. Only the RankForge service account publishes, and only what was approved.',
  },
  'audit.read': {
    label: 'Read the audit trail',
    detail: 'Every proposal, approval, publication and rollback, with who and when.',
  },
  'posture.read': {
    label: 'Read security posture',
    detail: 'Response headers, secret handling, data flow and the write perimeter.',
  },
  'cost.read': {
    label: 'Read cost',
    detail: 'Spend and credit burn per tool, set against measured outcomes.',
  },
  'users.manage': {
    label: 'Manage accounts',
    detail: 'Create, suspend and re-department accounts. Grants access without reading data.',
  },
}

export function can(department: Department, capability: Capability): boolean {
  return MATRIX[department].includes(capability)
}

/** Every department that holds a capability. Drives the matrix page's columns. */
export function departmentsWith(capability: Capability): Department[] {
  return DEPARTMENTS.filter((d) => can(d, capability))
}
