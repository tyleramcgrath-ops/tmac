import type { Department } from './rbac'

/**
 * Seeded demonstration accounts.
 *
 * Accounts are by DEPARTMENT, not by person. Nobody real is represented here,
 * no colleague's name or address appears, and the records behind the login are
 * fictional. The point of the demonstration is the flow and the boundaries,
 * which a role-shaped account shows better than a named one.
 *
 * The passwords for these accounts are published on the sign-in page on
 * purpose: this is a walkthrough environment holding invented data, and
 * everyone reviewing it needs to be able to get in. That is a property of this
 * demonstration, not a pattern to carry into a system holding client records.
 */
export type User = {
  id: string
  email: string
  name: string
  title: string
  department: Department
  salt: string
  hash: string
}

export const USERS: User[] = [
  {
    id: 'u_marketing',
    email: 'marketing@kr-command.demo',
    name: 'Marketing',
    title: 'Marketing team account',
    department: 'marketing',
    salt: '478c65ece7e93c6b7e7a9f8512aaa603',
    hash: '08fa164d00ab46e37dacf1029efb15f42ab061080e8c6a446f93b97cc10349d1',
  },
  {
    id: 'u_slm',
    email: 'slm@kr-command.demo',
    name: 'Service Line Marketing',
    title: 'Service line owner account',
    department: 'slm',
    salt: 'ac2e5392dfc16e2367c9563ed6e905f2',
    hash: '96fabce0d34e25ca2809c913f30a6615856be11f17aa7e857c3b05bcff7335b0',
  },
  {
    id: 'u_security',
    email: 'security@kr-command.demo',
    name: 'Security',
    title: 'Information security review account',
    department: 'security',
    salt: '102c47a620d90a52abcc41c16ee6cae3',
    hash: '392aa3e8094b995c6c0ae4a630a8a3ef29774aa1737fae341ff9ce37f7c05ffd',
  },
  {
    id: 'u_finance',
    email: 'finance@kr-command.demo',
    name: 'Finance',
    title: 'Budget and spend account',
    department: 'finance',
    salt: '48d9643abf841a03b1a855582bd9f698',
    hash: 'bbe81fd3de04840602b88ce454068b561f02b4a00de8ac29178b7d8b890655da',
  },
  {
    id: 'u_leadership',
    email: 'leadership@kr-command.demo',
    name: 'Leadership',
    title: 'Practice leadership account',
    department: 'leadership',
    salt: '295ede52254dc2c0e719923b2a053a43',
    hash: 'd2463d747c201b83db642b273a223f2f24bf6582c48d4655c3703f89e594402c',
  },
  {
    id: 'u_admin',
    email: 'admin@kr-command.demo',
    name: 'Administration',
    title: 'Account administration',
    department: 'admin',
    salt: '10d59470f23563cd7f217ff6fd22bbc5',
    hash: 'f315d826508412069e19a59e225b80b47cbb1e956ba2667f0756f0e51ccad19b',
  },
]

/** Credentials shown on the sign-in page. Kept beside USERS so they cannot drift. */
export const DEMO_CREDENTIALS: { email: string; password: string; department: Department }[] = [
  { email: 'marketing@kr-command.demo', password: 'demo-marketing-2026', department: 'marketing' },
  { email: 'slm@kr-command.demo', password: 'demo-serviceline-2026', department: 'slm' },
  { email: 'security@kr-command.demo', password: 'demo-security-2026', department: 'security' },
  { email: 'finance@kr-command.demo', password: 'demo-finance-2026', department: 'finance' },
  {
    email: 'leadership@kr-command.demo',
    password: 'demo-leadership-2026',
    department: 'leadership',
  },
  { email: 'admin@kr-command.demo', password: 'demo-administrator-2026', department: 'admin' },
]

export function findByEmail(email: string): User | undefined {
  const needle = email.trim().toLowerCase()
  return USERS.find((u) => u.email.toLowerCase() === needle)
}
