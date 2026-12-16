import { useMemo, useState } from 'react';
import { Briefcase, Building2, GraduationCap, Linkedin, Facebook, Twitter, Search, Users } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { safeHtmlContent } from '../utils/formatters';
import SeoHead from '../components/SeoHead';
import SmartImage from '../components/SmartImage';
import SyncEmptyState, { SectionSkeleton } from '../components/SyncEmptyState';

export default function StaffPage() {
  const { sections, isLoading, isSynced } = useCms();
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedDept, setSelectedDept] = useState('all');
  const [search, setSearch] = useState('');

  const principal = sections.principal || null;

  const committee = useMemo(() => {
    const raw = Array.isArray(sections.management_committee) ? sections.management_committee : [];
    return [...raw].sort((a, b) => Number(a.sort_order ?? 999) - Number(b.sort_order ?? 999));
  }, [sections.management_committee]);

  const teachersSection = sections.teachers || { page_settings: null, roles: [], teachers: [] };
  const allStaff = useMemo(
    () => (Array.isArray(teachersSection.teachers) ? teachersSection.teachers : []),
    [teachersSection.teachers]
  );

  const roles = useMemo(() => {
    if (Array.isArray(teachersSection.roles) && teachersSection.roles.length > 0) {
      return teachersSection.roles;
    }
    const map = new Map();
    allStaff.forEach((person) => {
      if (person.role_id || person.role_name) {
        const key = String(person.role_id ?? person.role_name);
        if (!map.has(key)) {
          map.set(key, {
            id: person.role_id ?? key,
            name: person.role_name || 'Staff',
            prefix: person.role_prefix || ''
          });
        }
      }
    });
    return Array.from(map.values());
  }, [teachersSection.roles, allStaff]);

  const departments = useMemo(() => {
    const raw = Array.isArray(sections.teacher_departments) ? sections.teacher_departments : [];
    if (raw.length > 0) return raw;
    const names = new Set(allStaff.map((s) => s.department_name).filter(Boolean));
    return Array.from(names).map((name, idx) => ({ department_id: idx + 1, department_name: name }));
  }, [sections.teacher_departments, allStaff]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allStaff.filter((person) => {
      const matchesRole =
        selectedRole === 'all' ||
        String(person.role_id) === String(selectedRole) ||
        String(person.role_name || '').toLowerCase() === String(selectedRole).toLowerCase();

      const matchesDept =
        selectedDept === 'all' ||
        String(person.department_name || '').toLowerCase() === String(selectedDept).toLowerCase();

      const matchesQuery =
        !q ||
        (person.name || '').toLowerCase().includes(q) ||
        (person.designation_name || '').toLowerCase().includes(q) ||
        (person.department_name || '').toLowerCase().includes(q) ||
        (person.role_name || '').toLowerCase().includes(q) ||
        (person.qualification || '').toLowerCase().includes(q);

      return matchesRole && matchesDept && matchesQuery;
    });
  }, [allStaff, selectedRole, selectedDept, search]);

  const pageTitle = teachersSection.page_settings?.page_title || 'Leadership, Teachers & Staff Directory';

  return (
    <>
      <SeoHead
        title="Leadership, Teachers & Staff"
        description={
          teachersSection.page_settings?.meta_description ||
          'Meet the Principal, Management Committee, Teachers, and Administrative Staff of M. G. SENIOR SECONDARY SCHOOL.'
        }
        keywords={teachersSection.page_settings?.meta_keyword}
      />

      <section className="bg-emerald-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Users className="h-4 w-4" />
            Our People
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold">{pageTitle}</h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-emerald-100">
            Dedicated academic educators, leadership committee, and administrative personnel guiding every student.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        {/* Principal Profile */}
        <section>
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
            Principal&apos;s Profile
          </h2>
          {isLoading ? (
            <SectionSkeleton cards={1} />
          ) : !isSynced || !principal ? (
            <SyncEmptyState
              compact
              title="Principal profile syncing soon"
              description="Principal details will display once local CMS data is synced."
            />
          ) : (
            <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-8">
              <div className="lg:col-span-4">
                <SmartImage
                  src={principal.photo_url}
                  alt={principal.name}
                  fallbackType="person"
                  initials={principal.name}
                  className="aspect-[4/4.2] w-full rounded-xl object-cover border border-slate-100"
                />
              </div>
              <div className="lg:col-span-8 flex flex-col justify-center">
                <span className="inline-block w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800">
                  Principal
                </span>
                <h3 className="mt-3 font-display text-2xl font-bold text-slate-900">
                  {principal.name}
                </h3>
                {principal.qualification && (
                  <p className="mt-1 text-sm font-semibold text-emerald-700">
                    {principal.qualification}
                  </p>
                )}
                <div
                  className="mt-4 space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: safeHtmlContent(principal.message) }}
                />
              </div>
            </div>
          )}
        </section>

        {/* Management Committee */}
        <section>
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
            Management Committee
          </h2>
          {isLoading ? (
            <SectionSkeleton cards={4} />
          ) : !isSynced || committee.length === 0 ? (
            <SyncEmptyState
              compact
              title="Management Committee syncing soon"
              description="Committee member records will appear once local CMS sync is complete."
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
                    className="h-56 w-full object-cover"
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
        </section>

        {/* All Teachers & School Staff Directory */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Faculty &amp; All School Staff
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Filter across teaching faculty, administration, library, accounts, and support roles.
              </p>
            </div>
            {isSynced && allStaff.length > 0 && (
              <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                Showing {filteredStaff.length} of {allStaff.length} staff members
              </span>
            )}
          </div>

          {/* Role Filter Tabs */}
          {roles.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedRole('all')}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  selectedRole === 'all'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                All Roles
              </button>
              {roles.map((role) => {
                const roleKey = String(role.id ?? role.name);
                const active = String(selectedRole) === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    onClick={() => setSelectedRole(roleKey)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                      active
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {role.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Search & Department Filter */}
          <div className="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-12">
            <div className="relative sm:col-span-7">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, designation, qualification, or role..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="relative sm:col-span-3">
              <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                aria-label="Filter by department"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d.department_id || d.department_name} value={d.department_name}>
                    {d.department_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 flex items-center">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('all');
                  setSelectedDept('all');
                  setSearch('');
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {isLoading ? (
            <SectionSkeleton cards={6} />
          ) : !isSynced || allStaff.length === 0 ? (
            <SyncEmptyState
              title="Staff directory syncing soon"
              description="Teachers, administrators, and staff profiles will appear once /cms-sync/bundle.json is synced."
            />
          ) : filteredStaff.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              No staff members matched the selected role, department, or search query.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredStaff.map((person) => (
                <article
                  key={person.id || `${person.name}-${person.role_id}`}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-60 bg-slate-100">
                    <SmartImage
                      src={person.photo_url}
                      alt={person.name}
                      fallbackType="person"
                      initials={person.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap gap-1.5">
                      {person.role_name && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          {person.role_name}
                        </span>
                      )}
                      {person.designation_name && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          {person.designation_name}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2.5 font-sans text-base font-bold text-slate-900">
                      {person.name}
                    </h3>

                    <div className="mt-2 space-y-1.5 text-xs text-slate-600 flex-1">
                      {person.department_name && (
                        <p className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>{person.department_name}</span>
                        </p>
                      )}
                      {person.qualification && (
                        <p className="flex items-center gap-1.5">
                          <GraduationCap className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>{person.qualification}</span>
                        </p>
                      )}
                      {person.total_experience && (
                        <p className="flex items-center gap-1.5">
                          <Briefcase className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>Experience: {person.total_experience}</span>
                        </p>
                      )}
                      {person.experience_details && (
                        <p className="text-slate-500 line-clamp-2 pt-1">
                          {person.experience_details}
                        </p>
                      )}
                    </div>

                    {(person.facebook_url || person.twitter_url || person.linkedin_url) && (
                      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                        {person.facebook_url && (
                          <a
                            href={person.facebook_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${person.name} Facebook`}
                            className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Facebook className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {person.twitter_url && (
                          <a
                            href={person.twitter_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${person.name} Twitter`}
                            className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Twitter className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {person.linkedin_url && (
                          <a
                            href={person.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${person.name} LinkedIn`}
                            className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Linkedin className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
