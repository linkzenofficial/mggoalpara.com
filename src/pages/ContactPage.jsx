import { useMemo } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { useCms } from '../context/CmsContext';
import { parsePhones } from '../utils/formatters';
import SeoHead from '../components/SeoHead';
import SmartImage from '../components/SmartImage';

function extractIframeSrc(iframeHtml) {
  if (!iframeHtml) return '';
  const trimmed = String(iframeHtml).trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const match = trimmed.match(/src=["']([^"']+)["']/i);
  return match ? match[1] : '';
}

export default function ContactPage() {
  const { contact, isSynced } = useCms();
  const phones = parsePhones(contact.phone);

  const mapSrc = useMemo(() => {
    const extracted = extractIframeSrc(contact.map_iframe);
    if (extracted) return extracted;
    const query = encodeURIComponent(`${SCHOOL_CONFIG.schoolName}, ${contact.address}`);
    return `https://maps.google.com/maps?q=${query}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  }, [contact.map_iframe, contact.address]);

  return (
    <>
      <SeoHead
        title={contact.page_title || 'Contact Us'}
        description={contact.meta_description}
        keywords={contact.meta_keyword}
      />

      <section className="bg-emerald-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <MapPin className="h-4 w-4" />
            Reach Us
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold">
            {contact.page_title || 'Contact Us'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-emerald-100">
            {contact.box_description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              {contact.box_image_url && (
                <SmartImage
                  src={contact.box_image_url}
                  alt={contact.box_title}
                  className="h-48 w-full object-cover"
                />
              )}
              <div className="p-6 space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {contact.box_title || SCHOOL_CONFIG.schoolName}
                  </h2>
                  {!isSynced && (
                    <span className="mt-1 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      Showing default school details (CMS sync pending)
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-slate-500">
                      Campus Address
                    </h3>
                    <p className="mt-1 text-sm font-medium text-slate-800">{contact.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-slate-500">
                      Helpline Numbers
                    </h3>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {phones.map((ph) => (
                        <a
                          key={ph}
                          href={`tel:${ph}`}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-800 transition"
                        >
                          {ph}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-slate-500">
                      Official Email
                    </h3>
                    <a
                      href={`mailto:${contact.email}`}
                      className="mt-1 block text-sm font-semibold text-emerald-700 hover:underline break-all"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                  <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-slate-500">
                      Office Hours
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Monday – Saturday: 8:30 AM to 2:30 PM
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs h-full min-h-[420px] flex flex-col">
              <div className="border-b border-slate-100 px-6 py-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {contact.form_title || 'Campus Location Map'}
                </h2>
                <p className="text-xs text-slate-500">{contact.address}</p>
              </div>
              <div className="flex-1 min-h-[380px] bg-slate-100">
                <iframe
                  title={`${SCHOOL_CONFIG.schoolName} Map`}
                  src={mapSrc}
                  className="h-full w-full min-h-[380px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
