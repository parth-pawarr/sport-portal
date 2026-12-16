import { Link } from 'react-router-dom';
import logoUrl from '../assets/kkw-logo.png';

export function AppBrand() {
  return (
    <Link className="flex items-center gap-3 text-white" to="/">
      <span className="grid h-11 w-16 place-items-center rounded-lg bg-card p-1">
        <img
          className="max-h-full max-w-full object-contain"
          src={logoUrl}
          alt="Karmaveer Kakasaheb Wagh Education Society logo"
        />
      </span>
      <span className="font-display text-2xl font-extrabold leading-none">
        Sports Portal
      </span>
    </Link>
  );
}
