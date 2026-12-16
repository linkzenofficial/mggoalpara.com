import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  GraduationCap,
  HelpCircle,
  IdCard,
  Quote,
  Star,
  Users
} from 'lucide-react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { useCms } from '../context/CmsContext';
import { formatDate, safeHtmlContent, stripHtml } from '../utils/formatters';
import SeoHead from '../components/SeoHead';
import SmartImage from '../components/SmartImage';
import SyncEmptyState, { SectionSkeleton } from '../components/SyncEmptyState';

export default function HomePage() {
  const { sections, isLoading, isSynced, contact, meta } = useCms();
  const [slideIdx, setSlideIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [teacherIndex, setTeacherIndex] = useState(0);
  const [teacherPaused, setTeacherPaused] = useState(false);
  const [cardsPerView, setCardsPerView] = useState(() => {
    if (typeof window === 'undefined') return 4;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 4;
  });

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 640) setCardsPerView(1);
      else if (window.innerWidth < 1024) setCardsPerView(2);
      else setCardsPerView(4);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const slides = useMemo(() => {
    const raw = Array.isArray(sections.slider) ? sections.slider : [];
    return raw.filter((s) => s && (s.active === undefined || s.active === 1 || s.active === true || s.active === '1'));
  }, [sections.slider]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (slideIdx >= slides.length) setSlideIdx(0);
  }, [slides.length, slideIdx]);

  const latestNews = useMemo(() => {
    const raw = Array.isArray(sections.news) ? sections.news : [];
    return raw
      .filter((n) => n && (n.show_web === undefined || n.show_web === 1 || n.show_web === true || n.show_web === '1'))
      .slice(0, 6);
  }, [sections.news]);

  const toppers = useMemo(() => {
    const raw = Array.isArray(sections.academic_results) ? sections.academic_results : [];
    return [...raw].sort((a, b) => Number(a.sort_order ?? a.rank ?? 999) - Number(b.sort_order ?? b.rank ?? 999));
  }, [sections.academic_results]);

  const principal = sections.principal || null;

  const committee = useMemo(() => {
    const raw = Array.isArray(sections.management_committee) ? sections.management_committee : [];
    return [...raw].sort((a, b) => Number(a.sort_order ?? 999) - Number(b.sort_order ?? 999));
  }, [sections.management_committee]);

  const { teachersOnly, staffOnly } = useMemo(() => {
    const teacherSection = sections.teachers || {};
    const allMembers = Array.isArray(teacherSection.teachers) ? teacherSection.teachers : [];
    const rolesList = Array.isArray(teacherSection.roles) ? teacherSection.roles : [];
    const teacherRoleIds = new Set(
      rolesList
        .filter((r) => /teacher/i.test(`${r.name || ''} ${r.prefix || ''}`))
        .map((r) => String(r.id))
    );

    const teachers = [];
    const otherStaff = [];

    allMembers.forEach((member) => {
      const roleText = `${member.role_name || ''} ${member.role_prefix || ''}`;
      const isTeacher =
        /teacher/i.test(roleText) ||
        (member.role_id !== undefined && teacherRoleIds.has(String(member.role_id))) ||
        (!member.role_name && !member.role_prefix && teacherRoleIds.size === 0);

      if (isTeacher) {
        teachers.push(member);
      } else {
        otherStaff.push(member);
      }
    });

    return { teachersOnly: teachers, staffOnly: otherStaff };
  }, [sections.teachers]);

  const maxTeacherSlide = Math.max(0, teachersOnly.length - cardsPerView);

  useEffect(() => {
    if (teacherIndex > maxTeacherSlide) {
      setTeacherIndex(0);
    }
  }, [teacherIndex, maxTeacherSlide]);

  useEffect(() => {
    if (teacherPaused || teachersOnly.length <= cardsPerView) return;
    const timer = setInterval(() => {
      setTeacherIndex((prev) => (prev >= maxTeacherSlide ? 0 : prev + 1));
    }, 3500);
    return () => clearInterval(timer);
  }, [teacherPaused, teachersOnly.length, cardsPerView, maxTeacherSlide]);

  const testimonials = useMemo(
    () => (Array.isArray(sections.testimonial) ? sections.testimonial : []),
    [sections.testimonial]
  );

  const faqs = useMemo(() => (Array.isArray(sections.faq) ? sections.faq : []), [sections.faq]);

  const currentSlide = slides[slideIdx];
  const slidePos = currentSlide?.position || 'left';
  const alignmentClass =
    slidePos === 'center'
      ? 'items-center text-center mx-auto'
      : slidePos === 'right'
        ? 'items-end text-right ml-auto'
        : 'items-start text-left';

  return (
    <>
      <SeoHead
        title="Home"
        description={meta?.meta_description}
        keywords={meta?.meta_keyword}
      />

      {/* 1. Hero Carousel (Local sections.slider) */}
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        {slides.length > 0 && currentSlide ? (
          <div className="relative min-h-[460px] sm:min-h-[540px] flex items-center">
            <SmartImage
              src={currentSlide.image_url}
              alt={currentSlide.title || SCHOOL_CONFIG.schoolName}
              loading="eager"
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/65 to-emerald-950/40" />

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <div className={`flex max-w-2xl flex-col ${alignmentClass}`}>
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {SCHOOL_CONFIG.schoolName}
                </span>
                <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-tight">
                  {currentSlide.title || SCHOOL_CONFIG.schoolName}
                </h1>
                {currentSlide.subtitle && (
                  <p className="mt-4 text-base sm:text-lg text-emerald-100 leading-relaxed">
                    {currentSlide.subtitle}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/admission"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-400"
                  >
                    <span>Apply for Admission</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/portal"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
                  >
                    <span>Student Portal</span>
                  </Link>
                </div>
              </div>
            </div>

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                  aria-label="Previous slide"
                  className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2.5 text-white backdrop-blur-xs transition hover:bg-black/60"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                  aria-label="Next slide"
                  className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2.5 text-white backdrop-blur-xs transition hover:bg-black/60"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === slideIdx ? 'w-8 bg-amber-400' : 'w-2.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="school-pattern relative py-16 sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-800/60 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {isLoading ? 'Loading local school showcase...' : 'Content syncing soon'}
                </span>
                <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-tight">
                  {SCHOOL_CONFIG.schoolName}
                </h1>
                <p className="mt-4 text-base sm:text-lg text-emerald-100 leading-relaxed">
                  {contact.address} — Empowering students with strong academic foundations,
                  character development, and modern digital student services.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/admission"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-400"
                  >
                    <span>Online Admission</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/portal"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    <span>Admit Card & Marksheet</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Quick Action Strip */}
      <section className="relative z-20 -mt-6 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Online Admission',
              desc: 'Apply online for upcoming academic session',
              to: '/admission',
              icon: GraduationCap,
              accent: 'bg-emerald-50 text-emerald-700'
            },
            {
              title: 'Admission Status',
              desc: 'Track application by Reference Number',
              to: '/admission-status',
              icon: FileCheck2,
              accent: 'bg-amber-50 text-amber-700'
            },
            {
              title: 'Admit Card',
              desc: 'Generate & print examination admit card',
              to: '/admit-card',
              icon: IdCard,
              accent: 'bg-sky-50 text-sky-700'
            },
            {
              title: 'Marksheet Portal',
              desc: 'Check exam results & download PDF',
              to: '/marksheet',
              icon: FileSpreadsheet,
              accent: 'bg-violet-50 text-violet-700'
            }
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-md transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg"
            >
              <div className={`rounded-xl p-2.5 ${item.accent}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-sans text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Latest Notices (Local sections.news) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Bell className="h-4 w-4" />
              Notice Board
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Latest Notices & Announcements
            </h2>
          </div>
          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <span>View All Notices</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <SectionSkeleton cards={3} />
        ) : !isSynced || latestNews.length === 0 ? (
          <SyncEmptyState
            compact
            title="Notices syncing soon"
            description="School circulars and notices will appear here automatically once synced locally to /cms-sync/bundle.json."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestNews.map((item) => (
              <article
                key={item.id || item.alias || item.title}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
              >
                {item.image_url && (
                  <SmartImage
                    src={item.image_url}
                    alt={item.title}
                    className="h-44 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  {item.date && (
                    <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      {formatDate(item.date)}
                    </span>
                  )}
                  <h3 className="mt-1.5 font-sans text-lg font-bold text-slate-900 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-slate-600 line-clamp-3">
                    {stripHtml(item.description)}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <Link
                      to="/news"
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                    >
                      Read More →
                    </Link>
                    {item.attachment_type === 'file' && item.attachment_file_url && (
                      <a
                        href={item.attachment_file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{item.attachment_name || 'Download'}</span>
                      </a>
                    )}
                    {item.attachment_type === 'link' && (item.attachment_link || item.action_url) && (
                      <a
                        href={item.attachment_link || item.action_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open Link</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 3. Principal's Desk (Local sections.principal) */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <SectionSkeleton cards={2} />
          ) : !isSynced || !principal ? (
            <SyncEmptyState
              compact
              title="Principal's Desk syncing soon"
              description="The Principal's message and leadership profile will appear once synced locally."
            />
          ) : (
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
                  <SmartImage
                    src={principal.photo_url}
                    alt={principal.name || 'Principal'}
                    fallbackType="person"
                    initials={principal.name}
                    className="aspect-[4/4.5] w-full object-cover"
                  />
                  <div className="bg-emerald-900 p-4 text-white">
                    <h3 className="font-display text-lg font-bold">{principal.name}</h3>
                    {principal.qualification && (
                      <p className="text-xs text-emerald-200 mt-0.5">{principal.qualification}</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="lg:col-span-8">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  From the Principal&apos;s Desk
                </span>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  {principal.page_title || "Principal's Message"}
                </h2>
                <div
                  className="mt-5 space-y-3 text-slate-600 leading-relaxed text-base"
                  dangerouslySetInnerHTML={{ __html: safeHtmlContent(principal.message) }}
                />
                <div className="mt-6">
                  <Link
                    to="/staff"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                  >
                    <Users className="h-4 w-4" />
                    <span>Meet Our Leadership & Faculty</span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Academic Toppers Showcase (Local sections.academic_results) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
            <Award className="h-4 w-4" />
            Academic Excellence
          </span>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Our Pride &amp; Toppers Showcase
          </h2>
        </div>

        {isLoading ? (
          <SectionSkeleton cards={4} />
        ) : !isSynced || toppers.length === 0 ? (
          <SyncEmptyState
            compact
            title="Academic results syncing soon"
            description="Student topper profiles and academic honors will appear once synced locally."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {toppers.map((student) => (
              <div
                key={student.id || student.student_name}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-center shadow-xs transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <SmartImage
                    src={student.photo_url}
                    alt={student.student_name}
                    fallbackType="person"
                    initials={student.student_name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  {student.rank !== undefined && student.rank !== null && student.rank !== '' && (
                    <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-sm">
                      Rank #{student.rank}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-sans text-base font-bold text-slate-900">
                    {student.student_name}
                  </h3>
                  {student.percentage !== undefined && student.percentage !== null && (
                    <p className="mt-1 text-sm font-semibold text-emerald-700">
                      {String(student.percentage).includes('%')
                        ? student.percentage
                        : `${student.percentage}%`}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Teachers Auto-Sliding Showcase (Local sections.teachers -> Teacher role) */}
      <section className="bg-white border-t border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <GraduationCap className="h-4 w-4" />
                Teaching Faculty
              </span>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Our Experienced Teachers
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {teachersOnly.length > cardsPerView && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setTeacherIndex((prev) => (prev <= 0 ? maxTeacherSlide : prev - 1))
                    }
                    aria-label="Previous teachers"
                    className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTeacherIndex((prev) => (prev >= maxTeacherSlide ? 0 : prev + 1))
                    }
                    aria-label="Next teachers"
                    className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
              <Link
                to="/staff"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
              >
                <span>All Faculty</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {isLoading ? (
            <SectionSkeleton cards={4} />
          ) : !isSynced || teachersOnly.length === 0 ? (
            <SyncEmptyState
              compact
              title="Teachers showcase syncing soon"
              description="Faculty profiles will appear here in an auto-sliding showcase once synced locally."
            />
          ) : (
            <div
              className="relative overflow-hidden"
              onMouseEnter={() => setTeacherPaused(true)}
              onMouseLeave={() => setTeacherPaused(false)}
            >
              <div
                className="flex transition-transform duration-700 ease-in-out"
                style={{
                  transform: `translateX(-${(teacherIndex * 100) / cardsPerView}%)`
                }}
              >
                {teachersOnly.map((teacher) => (
                  <div
                    key={teacher.id || teacher.name}
                    className="shrink-0 px-3"
                    style={{ width: `${100 / cardsPerView}%` }}
                  >
                    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md">
                      <div className="relative h-56 bg-slate-100">
                        <SmartImage
                          src={teacher.photo_url}
                          alt={teacher.name}
                          fallbackType="person"
                          initials={teacher.name}
                          className="h-full w-full object-cover"
                        />
                        {teacher.department_name && (
                          <span className="absolute bottom-3 left-3 rounded-full bg-emerald-900/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                            {teacher.department_name}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="font-sans text-base font-bold text-slate-900">
                          {teacher.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                          {teacher.designation_name || teacher.role_name || 'Teacher'}
                        </p>
                        {teacher.qualification && (
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
                            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span className="truncate">{teacher.qualification}</span>
                          </p>
                        )}
                        {teacher.total_experience && (
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Briefcase className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                            <span>Exp: {teacher.total_experience}</span>
                          </p>
                        )}
                      </div>
                    </article>
                  </div>
                ))}
              </div>

              {maxTeacherSlide > 0 && (
                <div className="mt-6 flex justify-center gap-1.5">
                  {Array.from({ length: maxTeacherSlide + 1 }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTeacherIndex(idx)}
                      aria-label={`Teacher slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === teacherIndex
                          ? 'w-7 bg-emerald-700'
                          : 'w-2 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 6. Administrative & Support Staff Section (Local sections.teachers -> Non-teacher roles) */}
      <section className="bg-slate-50 border-t border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Users className="h-4 w-4" />
                Administration &amp; Support
              </span>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
                School Staff Directory
              </h2>
            </div>
            <Link
              to="/staff"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
            >
              <span>Filter by Role &amp; Department</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <SectionSkeleton cards={4} />
          ) : !isSynced ? (
            <SyncEmptyState
              compact
              title="School staff syncing soon"
              description="Administrative, library, accounts, and support staff profiles will appear once synced locally."
            />
          ) : staffOnly.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              Administrative &amp; support staff members will appear here when assigned in the school CMS.{' '}
              <Link to="/staff" className="font-semibold text-emerald-700 hover:underline">
                View Full Directory →
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {staffOnly.slice(0, 8).map((member) => (
                <article
                  key={member.id || `${member.name}-${member.role_id}`}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <SmartImage
                    src={member.photo_url}
                    alt={member.name}
                    fallbackType="person"
                    initials={member.name}
                    className="h-52 w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap gap-1.5">
                      {member.role_name && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          {member.role_name}
                        </span>
                      )}
                      {member.designation_name && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          {member.designation_name}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-sans text-base font-bold text-slate-900">
                      {member.name}
                    </h3>
                    {member.department_name && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{member.department_name}</span>
                      </p>
                    )}
                    {member.qualification && (
                      <p className="mt-1 text-xs text-slate-500">{member.qualification}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Management Committee (Local sections.management_committee) */}
      <section className="bg-slate-100/80 border-y border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Governance
              </span>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Management Committee
              </h2>
            </div>
            <Link
              to="/staff"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
            >
              <span>Full Staff Directory</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <SectionSkeleton cards={4} />
          ) : !isSynced || committee.length === 0 ? (
            <SyncEmptyState
              compact
              title="Management Committee syncing soon"
              description="School governing committee members will appear here once synced locally."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {committee.map((member) => (
                <div
                  key={member.id || member.name}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                  <SmartImage
                    src={member.photo_url}
                    alt={member.name}
                    fallbackType="person"
                    initials={member.name}
                    className="h-52 w-full object-cover"
                  />
                  <div className="p-4 text-center">
                    <h3 className="font-sans text-base font-bold text-slate-900">{member.name}</h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      {member.designation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Testimonials + FAQ Accordion */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Testimonials */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Community Voices
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 mb-6">
              Parent &amp; Student Testimonials
            </h2>

            {isLoading ? (
              <SectionSkeleton cards={1} />
            ) : !isSynced || testimonials.length === 0 ? (
              <SyncEmptyState
                compact
                title="Testimonials syncing soon"
                description="Parent and alumni reviews will appear once synced locally."
              />
            ) : (
              <div className="space-y-4">
                {testimonials.map((t) => {
                  const stars = Math.min(5, Math.max(1, Number(t.rank || 5)));
                  return (
                    <div
                      key={t.id || `${t.name}-${t.surname}`}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <SmartImage
                            src={t.image_url}
                            alt={`${t.name} ${t.surname || ''}`}
                            fallbackType="person"
                            initials={`${t.name || ''} ${t.surname || ''}`}
                            className="h-12 w-12 shrink-0 rounded-full object-cover border border-slate-200"
                          />
                          <div>
                            <h3 className="font-sans text-sm font-bold text-slate-900">
                              {t.name} {t.surname}
                            </h3>
                            <div className="mt-0.5 flex items-center gap-0.5 text-amber-400">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${
                                    i < stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <Quote className="h-6 w-6 text-emerald-200 shrink-0" />
                      </div>
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                        {stripHtml(t.description)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* FAQ Accordion */}
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <HelpCircle className="h-4 w-4" />
              Questions &amp; Answers
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 mb-6">
              Frequently Asked Questions
            </h2>

            {isLoading ? (
              <SectionSkeleton cards={1} />
            ) : !isSynced || faqs.length === 0 ? (
              <SyncEmptyState
                compact
                title="FAQs syncing soon"
                description="Frequently asked admission and campus questions will appear once synced locally."
              />
            ) : (
              <div className="space-y-3">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.id || idx}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 transition"
                      >
                        <span>{faq.title}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-emerald-700 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div
                          className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600 leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: safeHtmlContent(faq.description) }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
