import type { Metadata } from 'next'
import { PageIntro } from '../_components/page-intro'
import { Faq } from '../_components/faq'
import { Pricing, FinalCTA } from '../../rankforge/components/pricing-cta'

export const metadata: Metadata = {
  title: 'Free | RankForge',
  description:
    'RankForge is free. Audit, fix, and safely deploy SEO changes to WordPress, with every change verified and reversible, and real proof it moved Search Console metrics. No trial, no card.',
  alternates: { canonical: '/pricing' },
}

const FAQ_ITEMS = [
  { q: 'Is RankForge really free?', a: 'Yes. Create an account and every feature is unlocked, including automatic WordPress deploys, rank tracking and AI citation checks. There is no paid plan.' },
  { q: 'Is there a trial or a time limit?', a: 'No. There is no trial clock and nothing expires. Your account keeps full access.' },
  { q: 'Do I need a credit card?', a: 'No. Sign up with an email and a password, nothing else.' },
]

export default function PricingPage() {
  return (
    <>
      <PageIntro
        eyebrow="Free"
        title="Every feature. Free."
        sub="Sign up and everything is unlocked, including automatic WordPress deploys. No trial, no card, nothing to buy."
      />
      <Pricing heading={false} />
      <Faq eyebrow="FAQ" title="Free — questions, answered" items={FAQ_ITEMS} />
      <FinalCTA />
    </>
  )
}
