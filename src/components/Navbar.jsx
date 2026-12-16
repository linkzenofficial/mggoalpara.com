import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ArrowRight,
  FileCheck2,
  GraduationCap,
  LogIn,
  Mail,
  MapPin,
  Menu,
  Phone,
  X
} from 'lucide-react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { useCms } from '../context/CmsContext';
import { parsePhones } from '../utils/formatters';
import SmartImage from './SmartImage';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Notices', to: '/news' },
  { label: 'Faculty & Staff', to: '/staff' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Admission', to: '/admission' },
  { label: 'Student Portal', to: '/portal' },
  { label: 'Contact', to: '/contact' }
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { contact, meta } = useCms();

  const phones = parsePhones(contact.phone);
  const primaryPhone = phones[0] || '';
  const schoolName = meta?.school_name || SCHOOL_CONFIG.schoolName;
  const logoSrc = meta?.logo_url || SCHOOL_CONFIG.logoUrl;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-xs border-b border-slate-200/80">
      {/* Top Institutional Info Bar */}
      <div className="bg-emerald-900 text-emerald-50 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {contact.address && (
              <span className="inline-flex items-center gap-1.5 text-emerald-100">
                <MapPin className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span className="truncate max-w-[240px] sm:max-w-none">{contact.address}</span>
              </span>
            )}
            {primaryPhone && (
              <a
                href={`tel:${primaryPhone}`}
                className="inline-flex items-center gap-1.5 text-emerald-100 hover:text-white transition"
              >
                <Phone className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>{primaryPhone}</span>
              </a>
            )}
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="hidden md:inline-flex items-center gap-1.5 text-emerald-100 hover:text-white transition"
              >
                <Mail className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>{contact.email}</span>
              </a>
            )}
          </div>

          <div className="flex items-center gap-4 font-medium">
            <Link
              to="/admission-status"
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 transition"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>Admission Status</span>
            </Link>
            <span className="text-emerald-700">|</span>
            <Link
              to="/portal"
              className="inline-flex items-center gap-1 text-emerald-100 hover:text-white transition"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Admit Card & Marksheet</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group min-w-0">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-emerald-700/20 bg-white p-0.5 shadow-xs transition group-hover:scale-105">
            <SmartImage
              src={logoSrc}
              alt={`${schoolName} Logo`}
              fallbackType="logo"
              loading="eager"
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-display text-base sm:text-lg font-extrabold tracking-tight text-emerald-950 truncate">
              {schoolName}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-emerald-700 truncate">
              Goalpara, Assam • Excellence in Education
            </div>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-emerald-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* CTA, Login & Mobile Menu Button */}
        <div className="flex items-center gap-2">
          <a
            href={SCHOOL_CONFIG.adminLoginUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 bg-white px-3.5 py-2.5 text-sm font-semibold text-emerald-800 shadow-xs transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
          >
            <LogIn className="h-4 w-4" />
            <span>Login</span>
          </a>

          <Link
            to="/admission"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
          >
            <span>Apply Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a
                href={SCHOOL_CONFIG.adminLoginUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <LogIn className="h-4 w-4" />
                <span>Login</span>
              </a>
              <Link
                to="/admission"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
              >
                <span>Apply Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
