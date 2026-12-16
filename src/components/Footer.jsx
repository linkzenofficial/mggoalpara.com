import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { useCms } from '../context/CmsContext';
import { parsePhones } from '../utils/formatters';
import SmartImage from './SmartImage';

export default function Footer() {
  const { contact, meta, bundle } = useCms();
  const phones = parsePhones(contact.phone);
  const schoolName = meta?.school_name || SCHOOL_CONFIG.schoolName;
  const logoSrc = meta?.logo_url || SCHOOL_CONFIG.logoUrl;

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-white p-0.5">
                <SmartImage
                  src={logoSrc}
                  alt={schoolName}
                  fallbackType="logo"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white leading-snug">
                  {schoolName}
                </h3>
                <p className="text-xs text-emerald-400">Goalpara, Assam</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {contact.box_description ||
                'Empowering students in Goalpara with strong academic foundations, discipline, and modern learning opportunities.'}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-emerald-400 transition">
                  Notices & Announcements
                </Link>
              </li>
              <li>
                <Link to="/staff" className="hover:text-emerald-400 transition">
                  Leadership, Teachers & Staff
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-emerald-400 transition">
                  Photo & Video Gallery
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-emerald-400 transition">
                  Contact & Campus Map
                </Link>
              </li>
            </ul>
          </div>

          {/* Student & Admission Services */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Online Services
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/admission" className="hover:text-amber-400 transition">
                  Online Admission Form
                </Link>
              </li>
              <li>
                <Link to="/admission-status" className="hover:text-amber-400 transition">
                  Track Admission Status
                </Link>
              </li>
              <li>
                <Link to="/admit-card" className="hover:text-amber-400 transition">
                  Download Admit Card
                </Link>
              </li>
              <li>
                <Link to="/marksheet" className="hover:text-amber-400 transition">
                  View Marksheet & PDF
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info from Local sections.contact */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Campus Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div className="flex flex-wrap gap-x-2 gap-y-1">
                  {phones.map((ph) => (
                    <a
                      key={ph}
                      href={`tel:${ph}`}
                      className="hover:text-white transition"
                    >
                      {ph}
                    </a>
                  ))}
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <a href={`mailto:${contact.email}`} className="hover:text-white transition break-all">
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {schoolName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span>
              Design by{' '}
              <a
                href="https://www.linkzen.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 transition"
              >
                Linkzen Technology
                <ExternalLink className="h-3 w-3" />
              </a>
            </span>
            <span>
              Domain:{' '}
              <a
                href={`https://${SCHOOL_CONFIG.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white inline-flex items-center gap-1"
              >
                {SCHOOL_CONFIG.domain}
                <ExternalLink className="h-3 w-3" />
              </a>
            </span>
            {bundle?.synced_at && (
              <span className="text-emerald-500/80">
                CMS Synced: {new Date(bundle.synced_at).toLocaleDateString('en-IN')}
              </span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
