import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BellRing,
  Building2,
  CheckCircle2,
  Gem,
  Megaphone,
  ShieldCheck,
  Target,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import Button from '../components/common/Button';

const CAPABILITIES = [
  {
    icon: Building2,
    title: 'Account & Contact Intelligence',
    desc: 'Centralize jewellery manufacturers, bullion wholesalers, and multi-showroom retail chains with complete stakeholder directories.',
  },
  {
    icon: Activity,
    title: 'Behavioural Intent Scoring',
    desc: 'Automatically translate ERP product views, pricing visits, brochure downloads, and demo requests into 0–100 buying intent scores.',
  },
  {
    icon: Target,
    title: 'Prioritized Lead Pipeline',
    desc: 'Route high-intent jewellery accounts to sales representatives with structured stages, follow-up dates, and conversion tracking.',
  },
  {
    icon: Megaphone,
    title: 'Account-Based Campaigns',
    desc: 'Segment accounts by jewellery specialty, location, or intent tier and measure account engagement from targeted to converted.',
  },
  {
    icon: BarChart3,
    title: 'MongoDB Aggregation Analytics',
    desc: 'Monitor real-time pipeline revenue, conversion rates, segment trends, and representative output from one executive command centre.',
  },
  {
    icon: BellRing,
    title: 'Real-Time Socket.IO Alerts',
    desc: 'Receive instant workspace notifications the moment an account crosses High Intent, submits a contact request, or passes a task due date.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Capture Buyer Signals',
    desc: 'Jewellery buyers explore the Aurum ERP demonstration website—viewing pricing tiers, modules, and downloading product brochures.',
  },
  {
    step: '02',
    title: 'Compute Intent Score',
    desc: 'The backend scoring engine validates each session event, prevents duplicate inflation, and updates account intent up to 100.',
  },
  {
    step: '03',
    title: 'Trigger Sales Action',
    desc: 'Accounts reaching 70+ trigger instant alerts for managers and assigned sales representatives alongside follow-up tasks.',
  },
  {
    step: '04',
    title: 'Convert & Measure',
    desc: 'Teams progress qualified deals from discovery to conversion while live charts update campaign and pipeline ROI.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-brown-espresso">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gold-light/60 bg-gradient-to-b from-canvas via-canvas to-cream/70 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-brown shadow-soft">
              <Gem className="h-3.5 w-3.5 text-gold" />
              B2B Revenue Intelligence for Jewellery ERP
            </div>
            <h1 className="font-serif text-4xl font-bold leading-tight text-brown-espresso sm:text-5xl lg:text-6xl">
              Know which jewellery houses are ready for ERP transformation.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              MarketPulse unifies account management, live website intent scoring, targeted ABM
              campaigns, and real-time sales workflows into one refined command platform built for
              jewellery software teams.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link to="/register">
                <Button variant="primary" size="lg">
                  Get Started Free
                  <ArrowRight className="h-4 w-4 text-gold" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Sign In to Workspace
                </Button>
              </Link>
              <Link to="/demo">
                <Button variant="gold" size="lg">
                  Explore Live ERP Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Overview Strip */}
      <section className="border-b border-gold-light/50 bg-white py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
              The Industry Challenge
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-brown-espresso">
              Built specifically for high-trust jewellery ERP sales cycles.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted lg:col-span-2">
            Selling enterprise software to heritage showroom chains, gold refineries, and diamond
            manufacturers requires timing and precision. MarketPulse eliminates cold guesswork by
            tracking authentic buyer evaluation signals—like pricing evaluations and brochure
            downloads—so your sales and marketing teams focus first on accounts showing active
            purchase intent.
          </p>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
              Core Capabilities
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-brown-espresso sm:text-4xl">
              One connected revenue intelligence architecture.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="mp-card p-6 transition hover:-translate-y-0.5 hover:border-gold">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-brown-espresso">
                    <Icon className="h-5 w-5 text-gold-dark" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-brown-espresso">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="border-y border-gold-light/60 bg-cream/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
              End-to-End Workflow
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-brown-espresso sm:text-4xl">
              How MarketPulse turns interest into pipeline
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="mp-card p-6">
                <span className="font-data text-xs font-bold tracking-widest text-gold-dark">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 font-serif text-lg font-semibold text-brown-espresso">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Dashboard Preview */}
      <section id="preview" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
                Workspace Preview
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-brown-espresso">
                Editorial clarity for sales &amp; marketing leaders.
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 text-gold-dark" />
              Role-Based Access Control across 4 enterprise personas
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gold-light bg-white p-6 shadow-card sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Sample Executive View
                </p>
                <h3 className="font-serif text-2xl font-semibold text-brown-espresso">
                  Jewellery ERP Buyer Intelligence Overview
                </h3>
              </div>
              <span className="rounded-full border border-gold/50 bg-cream px-3 py-1 text-xs font-medium text-brown-espresso">
                Live Workspace Queries Real MongoDB Data Upon Sign-In
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-gold-light/60 bg-canvas p-4">
                <p className="text-xs text-muted">Tracked Signals</p>
                <p className="mt-1 font-serif text-xl font-bold text-brown-espresso">
                  6 Event Types
                </p>
                <p className="mt-1 text-xs text-gold-dark">+5 to +30 weighted scoring</p>
              </div>
              <div className="rounded-xl border border-gold-light/60 bg-canvas p-4">
                <p className="text-xs text-muted">High-Intent Threshold</p>
                <p className="mt-1 font-serif text-xl font-bold text-brown-espresso">
                  70 – 100 Score
                </p>
                <p className="mt-1 text-xs text-gold-dark">Instant Socket.IO alerts</p>
              </div>
              <div className="rounded-xl border border-gold-light/60 bg-canvas p-4">
                <p className="text-xs text-muted">Pipeline Governance</p>
                <p className="mt-1 font-serif text-xl font-bold text-brown-espresso">
                  7 Lead Stages
                </p>
                <p className="mt-1 text-xs text-gold-dark">New through Converted</p>
              </div>
              <div className="rounded-xl border border-gold-light/60 bg-canvas p-4">
                <p className="text-xs text-muted">RBAC Governance</p>
                <p className="mt-1 font-serif text-xl font-bold text-brown-espresso">
                  4 Distinct Roles
                </p>
                <p className="mt-1 text-xs text-gold-dark">Strict backend enforcement</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="rounded-xl border border-cream bg-cream/40 p-5 lg:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-brown">
                  Scoring Matrix Summary
                </p>
                <div className="mt-4 space-y-2.5 text-sm">
                  {[
                    ['Homepage Visit', '+5 pts', 'Initial brand awareness'],
                    ['Product Modules Tour', '+10 pts', 'Evaluating karigar & gold inventory workflows'],
                    ['Enterprise Pricing Review', '+20 pts', 'Active budget & seat evaluation'],
                    ['Brochure Download', '+15 pts', 'Offline stakeholder circulation'],
                    ['Contact & Demo Form', '+30 pts', 'Direct sales conversation intent'],
                    ['Repeated Session Return', '+10 pts', 'Multi-day buying committee interest'],
                  ].map(([label, pts, note]) => (
                    <div
                      key={label}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3.5 py-2 border border-gold-light/40"
                    >
                      <span className="font-medium text-brown-espresso">{label}</span>
                      <span className="text-xs text-muted">{note}</span>
                      <span className="font-data text-xs font-bold text-gold-dark">{pts}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl bg-brown-espresso p-6 text-canvas">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                    Ready to Demonstrate
                  </p>
                  <h4 className="mt-2 font-serif text-2xl font-semibold text-white">
                    Test the live buyer tracking loop right now.
                  </h4>
                  <p className="mt-3 text-sm text-canvas/80">
                    Sign in to MarketPulse, create a jewellery company, then visit the Aurum ERP
                    demo site to watch real-time intent scoring and notifications in action.
                  </p>
                </div>
                <ul className="my-5 space-y-2 text-xs text-gold-light">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-gold" />
                    Duplicate event protection per session
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-gold" />
                    100-point capped normalization
                  </li>
                </ul>
                <Link to="/demo">
                  <Button variant="gold" className="w-full">
                    Launch Aurum ERP Demo
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="border-t border-gold-light/60 bg-brown-espresso py-14 text-canvas">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:text-left lg:px-8">
          <div>
            <h2 className="font-serif text-3xl font-bold text-white">
              Start prioritizing high-intent jewellery accounts today.
            </h2>
            <p className="mt-2 text-sm text-canvas/75">
              MarketPulse — Build. Analyze. Prioritize. Convert.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register">
              <Button variant="gold" size="lg">
                Create Workspace Account
              </Button>
            </Link>
            <Link to="/login">
              <Button
                variant="outline"
                size="lg"
                className="border-gold/60 text-canvas hover:bg-brown"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-gold-light/40 bg-canvas py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-muted sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-medium text-brown-espresso">
            <Gem className="h-4 w-4 text-gold" />
            <span>MarketPulse</span>
          </div>
          <p>B2B Sales &amp; Marketing Intelligence Platform · Jewellery ERP Edition</p>
        </div>
      </footer>
    </div>
  );
}
