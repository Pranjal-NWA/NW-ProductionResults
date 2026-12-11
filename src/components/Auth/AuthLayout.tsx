import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import logo from "../../assets/logo.png";

type AuthLayoutProps = {
  children: ReactNode;
  hideHeroCopy?: boolean;
};

export function AuthLayout({
  children,
  hideHeroCopy = false,
}: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <header className="brand-header">
        <Link to="/" aria-label="Nautical Wings home">
          <img
            className="brand-logo"
            src={logo}
            alt="Nautical Wings Aerospace"
          />
        </Link>
      </header>

      <section className="auth-layout">
        <div className="form-column">
          <div className="auth-card">{children}</div>
        </div>

        <aside
          className="hero-column"
          aria-hidden="true"
        >
          {!hideHeroCopy && <HeroCopy />}
        </aside>
      </section>

      <div
        className="mobile-hero"
        aria-hidden="true"
      >
        {!hideHeroCopy && <HeroCopy mobile />}
      </div>
    </main>
  );
}

function HeroCopy({
  mobile = false,
}: {
  mobile?: boolean;
}) {
  const className = mobile
    ? "mobile-hero-copy"
    : "hero-copy";

  return (
    <div className={className}>
      <h2>
        Engineering the future of{" "}
        <span>Aviation.</span>
      </h2>

      <p>
        End-to-end propulsion solutions for UAVs,
        defence platforms,
        {!mobile && (
          <br className="desktop-only" />
        )}{" "}
        and next-generation electric aircraft.
      </p>
    </div>
  );
}