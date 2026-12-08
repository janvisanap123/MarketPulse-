import { Activity, ShieldCheck, Target } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function PublicLayout({ children }) {
  return (
    <div className="mp-auth-shell">
      <aside className="mp-auth-brand" aria-label="MarketPulse Overview">
        <div>
          <div className="mp-auth-brand__logo">
            <BrandLogo size={36} />
            <span className="mp-auth-brand__wordmark">MarketPulse</span>
            <span className="mp-auth-brand__pill">ABM</span>
          </div>

          <div className="mp-auth-brand__hero">
            <h1 className="mp-auth-brand__title">
              Precision B2B Sales &amp; Marketing Intelligence
            </h1>
            <p className="mp-auth-brand__tagline">
              Build. Analyze. Prioritize. Convert.
            </p>

            <ul className="mp-auth-brand__bullets">
              <li className="mp-auth-brand__bullet">
                <Activity size={18} className="mp-auth-brand__bullet-icon" aria-hidden="true" />
                <span>
                  Centralize target B2B accounts, decision-maker contacts, and website engagement
                  signals.
                </span>
              </li>
              <li className="mp-auth-brand__bullet">
                <Target size={18} className="mp-auth-brand__bullet-icon" aria-hidden="true" />
                <span>
                  Prioritize high-intent buyers and align sales and marketing workflows around real
                  activity.
                </span>
              </li>
              <li className="mp-auth-brand__bullet">
                <ShieldCheck size={18} className="mp-auth-brand__bullet-icon" aria-hidden="true" />
                <span>
                  Role-based workspace governance with HTTP-only JWT authentication and CSRF
                  protection.
                </span>
              </li>
            </ul>

            <div className="mp-auth-brand__preview" aria-hidden="true">
              <div className="mp-auth-brand__preview-row">
                <span>Platform Foundation</span>
                <span>Phase 1 &amp; 2 Active</span>
              </div>
              <div className="mp-auth-brand__preview-row">
                <span>Session Security</span>
                <span>HTTP-Only Cookie + CSRF</span>
              </div>
              <div className="mp-auth-brand__preview-row">
                <span>Role Governance</span>
                <span>4 RBAC Tiers Enforced</span>
              </div>
            </div>
          </div>
        </div>

        <p className="mp-auth-brand__footer">
          MarketPulse B2B Intelligence Workspace · Enterprise Foundation
        </p>
      </aside>

      <main className="mp-auth-main">{children}</main>
    </div>
  );
}
