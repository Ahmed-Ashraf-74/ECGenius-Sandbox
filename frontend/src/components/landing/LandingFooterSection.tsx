import { Link } from "react-router-dom";

export default function LandingFooterSection() {
  return (
      <footer className="px-4 sm:px-6 pt-8 pb-12">
        <div className="max-w-7xl mx-auto rounded-[2.5rem] bg-gradient-to-br from-[var(--color-brand-deep)] via-[var(--color-brand-navy)] to-[var(--color-brand-blue)] animate-gradient-shift text-white p-8 sm:p-14 relative overflow-hidden shadow-2xl">
          {/* Mesh Light Orbs Matching Auth Card */}
          <div className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-sky-300/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-[var(--color-brand-blue)]/35 blur-3xl" />
          <div className="pointer-events-none absolute top-1/2 right-14 w-44 h-44 rounded-full bg-rose-500/15 blur-3xl" />

          <div className="relative z-10 grid md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
            {/* Brand Column (Text Only - No Logo Image) */}
            <div className="md:col-span-5">
              <Link to="/" className="inline-block">
                <div className="text-3xl sm:text-4xl font-black tracking-tight">
                  <span className="text-white">ECG</span>
                  <span className="text-sky-300">enius</span>
                </div>
              </Link>
              <p className="mt-4 text-sm font-normal text-sky-100/85 leading-relaxed max-w-sm">
                AI-powered 12-lead ECG acquisition, explainable deep learning
                diagnostics, and doctor-guided cardiac recovery in one unified
                clinical platform.
              </p>
              <p className="mt-4 text-xs font-semibold tracking-[0.22em] uppercase text-sky-200/85">
                Smart. Explained.
              </p>
            </div>

            {/* Platform Navigation Column */}
            <div className="md:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-sky-200 mb-4">
                Platform
              </h4>
              <ul className="space-y-2.5 text-sm font-normal text-sky-100/85">
                <li>
                  <a
                    href="#overview"
                    className="hover:text-white transition-colors"
                  >
                    Overview
                  </a>
                </li>
                <li>
                  <a
                    href="#capabilities"
                    className="hover:text-white transition-colors"
                  >
                    Core Capabilities
                  </a>
                </li>
                <li>
                  <a
                    href="#workflow"
                    className="hover:text-white transition-colors"
                  >
                    Clinical Workflow
                  </a>
                </li>
                <li>
                  <a
                    href="#xai-compare"
                    className="hover:text-white transition-colors"
                  >
                    XAI Transparency
                  </a>
                </li>
              </ul>
            </div>

            {/* Role Portals Column */}
            <div className="md:col-span-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-sky-200 mb-4">
                Clinical Gateways
              </h4>
              <ul className="space-y-2.5 text-sm font-normal text-sky-100/85">
                <li>
                  <Link
                    to="/login?role=doctor"
                    className="hover:text-white transition-colors"
                  >
                    Doctor Workspace Sign In
                  </Link>
                </li>
                <li>
                  <Link
                    to="/login?role=patient"
                    className="hover:text-white transition-colors"
                  >
                    Patient Companion Login
                  </Link>
                </li>
                <li>
                  <Link
                    to="/login?role=support"
                    className="hover:text-white transition-colors"
                  >
                    Technical Support Console
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="hover:text-white transition-colors"
                  >
                    Request Account Activation
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="relative z-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-normal text-sky-100/80">
            <p>
              © {new Date().getFullYear()} ECGenius Clinical Platform. All
              rights reserved.
            </p>
            <p>12-Lead ECG • Explainable AI (XAI) • Role-Based Clinical Care</p>
          </div>
        </div>
      </footer>
  );
}
