import { redirect } from 'next/navigation'

// RankForge is free, so there is no billing page. Old links land on projects.
export default function BillingPage() {
  redirect('/projects')
}
