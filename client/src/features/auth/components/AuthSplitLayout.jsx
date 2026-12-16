import { Link } from 'react-router-dom';
import logoUrl from '../../../assets/kkw-logo.png';

export function AuthSplitLayout({ children, headline, description }) {
  return (
    <main className="grid min-h-screen bg-card lg:grid-cols-2">
      <section className="relative flex min-h-64 flex-col justify-between overflow-hidden bg-navy p-7 text-white sm:p-10 lg:min-h-screen lg:p-14">
        <div
          aria-hidden="true"
          className="auth-stripes pointer-events-none absolute inset-0 opacity-50"
        />
        <Link
          className="relative z-10 inline-flex w-fit items-center gap-4"
          to="/"
        >
          <span className="grid h-[60px] w-[88px] place-items-center rounded-xl bg-card p-2">
            <img
              className="max-h-full max-w-full object-contain"
              src={logoUrl}
              alt="Karmaveer Kakasaheb Wagh Education Society logo"
            />
          </span>
          <span className="font-display text-2xl font-extrabold uppercase">
            Sports Portal
          </span>
        </Link>
        <div className="relative z-10 mt-10 max-w-xl lg:mb-14">
          <p className="font-semibold uppercase tracking-[0.2em] text-muted-dark-light">
            Play. Compete. Win.
          </p>
          <h1 className="mt-4 text-5xl sm:text-7xl">{headline}</h1>
          <p className="mt-5 max-w-lg text-muted-dark-light">{description}</p>
        </div>
        <div className="relative z-10 mt-7 text-sm text-muted-dark-light">
          <Link className="underline" to="/tournaments">
            Browse public tournaments
          </Link>
        </div>
      </section>
      <section className="flex items-center justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="w-full max-w-lg">{children}</div>
      </section>
    </main>
  );
}
