import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Send,
  Upload
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { submitAdmission } from '../services/cmsClient';
import { safeHtmlContent } from '../utils/formatters';
import SeoHead from '../components/SeoHead';
import SyncEmptyState, { SectionSkeleton } from '../components/SyncEmptyState';
import AdmissionStatusPanel from '../components/AdmissionStatusPanel';

const SECTION_LABELS = {
  academic: 'Academic Details',
  student: 'Student Information',
  guardian: 'Parent / Guardian Details',
  documents: 'Photos & Documents'
};

function formatSubFieldLabel(key) {
  return String(key)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdmissionPage() {
  const { sections, isLoading, isSynced } = useCms();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'status' ? 'status' : 'apply';

  const admission = sections.admission || null;

  const [values, setValues] = useState({});
  const [groupValues, setGroupValues] = useState({});
  const [customValues, setCustomValues] = useState({});
  const [files, setFiles] = useState({});
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);
  const [copied, setCopied] = useState(false);

  const classes = useMemo(
    () => (Array.isArray(admission?.classes) ? admission.classes : []),
    [admission]
  );

  const categories = useMemo(
    () => (Array.isArray(admission?.categories) ? admission.categories : []),
    [admission]
  );

  const selectedClass = useMemo(
    () => classes.find((c) => String(c.id) === String(values.class_id || '')),
    [classes, values.class_id]
  );

  const classSections = useMemo(
    () => (Array.isArray(selectedClass?.sections) ? selectedClass.sections : []),
    [selectedClass]
  );

  const visibleStudentFields = useMemo(() => {
    const raw = Array.isArray(admission?.student_fields) ? admission.student_fields : [];
    return raw.filter((f) => f && Number(f.status) === 1);
  }, [admission]);

  const visibleCustomFields = useMemo(() => {
    const raw = Array.isArray(admission?.custom_fields) ? admission.custom_fields : [];
    return [...raw]
      .filter((f) => f && Number(f.status) === 1)
      .sort((a, b) => Number(a.field_order ?? 999) - Number(b.field_order ?? 999));
  }, [admission]);

  const groupedStudentFields = useMemo(() => {
    const groups = { academic: [], student: [], guardian: [], documents: [] };
    visibleStudentFields.forEach((field) => {
      const key = groups[field.section] ? field.section : 'student';
      groups[key].push(field);
    });
    return groups;
  }, [visibleStudentFields]);

  const hasClassField = visibleStudentFields.some((f) => f.name === 'class_id');
  const hasSectionField = visibleStudentFields.some(
    (f) => f.name === 'section' || f.name === 'section_id'
  );
  const hasCategoryField = visibleStudentFields.some(
    (f) => f.name === 'category' || f.name === 'category_id'
  );
  const hasFirstNameField = visibleStudentFields.some((f) => f.name === 'first_name');

  function updateValue(name, val) {
    setValues((prev) => {
      const next = { ...prev, [name]: val };
      if (name === 'class_id') {
        next.section = '';
        next.section_id = '';
      }
      return next;
    });
  }

  function updateGroupValue(fieldName, subKey, val) {
    setGroupValues((prev) => ({
      ...prev,
      [fieldName]: {
        ...(prev[fieldName] || {}),
        [subKey]: val
      }
    }));
  }

  function updateCustomValue(fieldId, val) {
    setCustomValues((prev) => ({ ...prev, [fieldId]: val }));
  }

  function updateFile(fieldName, fileObj) {
    setFiles((prev) => ({ ...prev, [fieldName]: fileObj || null }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');

    if (admission?.terms_conditions_description && !agreedTerms) {
      setSubmitError('Please accept the admission terms and conditions before submitting.');
      return;
    }

    const formData = new FormData();
    formData.append('tenant_id', '45');

    Object.entries(values).forEach(([key, val]) => {
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        formData.append(key, String(val).trim());
      }
    });

    // Ensure section_id is also passed if section was populated or vice-versa
    if (values.section && !values.section_id) {
      formData.append('section_id', String(values.section));
    }
    if (values.section_id && !values.section) {
      formData.append('section', String(values.section_id));
    }
    if (values.category && !values.category_id) {
      formData.append('category_id', String(values.category));
    }

    // Group fields (e.g. previous_school_details sub_fields)
    Object.entries(groupValues).forEach(([groupName, subMap]) => {
      Object.entries(subMap || {}).forEach(([subKey, subVal]) => {
        if (subVal !== undefined && subVal !== null && String(subVal).trim() !== '') {
          formData.append(`${groupName}[${subKey}]`, String(subVal).trim());
        }
      });
    });

    // Custom fields: custom_fields[student][{id}]
    visibleCustomFields.forEach((cf) => {
      const val =
        customValues[cf.id] !== undefined ? customValues[cf.id] : cf.default_value || '';
      if (val instanceof File) {
        formData.append(`custom_fields[student][${cf.id}]`, val);
      } else if (val !== undefined && val !== null && String(val).trim() !== '') {
        formData.append(`custom_fields[student][${cf.id}]`, String(val).trim());
      }
    });

    // Uploaded files (student_photo, guardian_photo, upload_documents, etc.)
    Object.entries(files).forEach(([key, fileObj]) => {
      if (fileObj instanceof File) {
        formData.append(key, fileObj);
      }
    });

    setSubmitting(true);
    try {
      const res = await submitAdmission(formData);
      setSubmittedData(res.data || res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err?.message || 'Submission failed. Please verify all required fields.');
    } finally {
      setSubmitting(false);
    }
  }

  function renderStudentField(field) {
    const isReq = Number(field.required) === 1;
    const labelText = field.label || formatSubFieldLabel(field.name);

    // Special handling for class_id, section/section_id, category/category_id
    if (field.name === 'class_id') {
      return (
        <div key={field.id || field.name}>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <select
            name="class_id"
            required={isReq}
            value={values.class_id || ''}
            onChange={(e) => updateValue('class_id', e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          >
            <option value="">Select Class</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (field.name === 'section' || field.name === 'section_id') {
      return (
        <div key={field.id || field.name}>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <select
            name={field.name}
            required={isReq}
            value={values[field.name] || ''}
            onChange={(e) => updateValue(field.name, e.target.value)}
            disabled={!values.class_id || classSections.length === 0}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none disabled:opacity-60"
          >
            <option value="">
              {!values.class_id
                ? 'Select Class First'
                : classSections.length === 0
                  ? 'No Sections Available'
                  : 'Select Section'}
            </option>
            {classSections.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.name}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (field.name === 'category' || field.name === 'category_id') {
      const catOptions =
        categories.length > 0
          ? categories.map((c) => ({ value: c.id, label: c.name }))
          : (field.options || []).map((opt) => ({ value: opt, label: opt }));
      return (
        <div key={field.id || field.name}>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <select
            name={field.name}
            required={isReq}
            value={values[field.name] || ''}
            onChange={(e) => updateValue(field.name, e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          >
            <option value="">Select Category</option>
            {catOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (field.field_type === 'group' && Array.isArray(field.sub_fields)) {
      return (
        <div
          key={field.id || field.name}
          className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-emerald-800">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {field.sub_fields.map((sub) => {
              const subName = typeof sub === 'string' ? sub : sub.name;
              const subLabel =
                typeof sub === 'string'
                  ? formatSubFieldLabel(sub)
                  : sub.label || formatSubFieldLabel(sub.name);
              return (
                <div key={subName}>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    {subLabel}
                  </label>
                  <input
                    type="text"
                    required={isReq}
                    value={(groupValues[field.name] && groupValues[field.name][subName]) || ''}
                    onChange={(e) => updateGroupValue(field.name, subName, e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (field.field_type === 'select') {
      const opts = Array.isArray(field.options) ? field.options : [];
      return (
        <div key={field.id || field.name}>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <select
            name={field.name}
            required={isReq}
            value={values[field.name] || ''}
            onChange={(e) => updateValue(field.name, e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          >
            <option value="">Select {labelText}</option>
            {opts.map((opt) => {
              const val = typeof opt === 'object' ? opt.value ?? opt.id ?? opt.name : opt;
              const lbl = typeof opt === 'object' ? opt.label ?? opt.name : opt;
              return (
                <option key={val} value={val}>
                  {lbl}
                </option>
              );
            })}
          </select>
        </div>
      );
    }

    if (field.field_type === 'textarea') {
      return (
        <div key={field.id || field.name} className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <textarea
            name={field.name}
            rows={3}
            required={isReq}
            value={values[field.name] || ''}
            onChange={(e) => updateValue(field.name, e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
      );
    }

    if (field.field_type === 'file') {
      const selectedFile = files[field.name];
      return (
        <div key={field.id || field.name}>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 hover:border-emerald-500 hover:bg-emerald-50/40">
            <span className="truncate">
              {selectedFile ? selectedFile.name : `Choose ${labelText}`}
            </span>
            <Upload className="h-4 w-4 shrink-0 text-emerald-700" />
            <input
              type="file"
              name={field.name}
              required={isReq && !selectedFile}
              onChange={(e) => updateFile(field.name, e.target.files?.[0])}
              className="hidden"
            />
          </label>
        </div>
      );
    }

    const inputType = ['date', 'email', 'tel', 'number'].includes(field.field_type)
      ? field.field_type
      : 'text';

    return (
      <div key={field.id || field.name}>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
          {labelText} {isReq && <span className="text-rose-600">*</span>}
        </label>
        <input
          type={inputType}
          name={field.name}
          required={isReq}
          value={values[field.name] || ''}
          onChange={(e) => updateValue(field.name, e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
        />
      </div>
    );
  }

  function renderCustomField(cf) {
    const labelText = cf.label || cf.field_label || formatSubFieldLabel(cf.name);
    const isReq = Number(cf.required) === 1;
    const fieldName = `custom_fields[student][${cf.id}]`;
    const val = customValues[cf.id] !== undefined ? customValues[cf.id] : cf.default_value || '';
    const colSpan = Number(cf.bs_column) >= 10 ? 'sm:col-span-2' : '';

    if (cf.field_type === 'select' || cf.field_type === 'dropdown') {
      const opts = Array.isArray(cf.options) ? cf.options : [];
      return (
        <div key={cf.id} className={colSpan}>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <select
            name={fieldName}
            required={isReq}
            value={val}
            onChange={(e) => updateCustomValue(cf.id, e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          >
            <option value="">Select {labelText}</option>
            {opts.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (cf.field_type === 'textarea') {
      return (
        <div key={cf.id} className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <textarea
            name={fieldName}
            rows={3}
            required={isReq}
            value={val}
            onChange={(e) => updateCustomValue(cf.id, e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
      );
    }

    if (cf.field_type === 'file') {
      return (
        <div key={cf.id} className={colSpan}>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
            {labelText} {isReq && <span className="text-rose-600">*</span>}
          </label>
          <input
            type="file"
            name={fieldName}
            required={isReq}
            onChange={(e) => updateCustomValue(cf.id, e.target.files?.[0] || null)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm"
          />
        </div>
      );
    }

    const inputType = ['date', 'email', 'tel', 'number'].includes(cf.field_type)
      ? cf.field_type
      : 'text';

    return (
      <div key={cf.id} className={colSpan}>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
          {labelText} {isReq && <span className="text-rose-600">*</span>}
        </label>
        <input
          type={inputType}
          name={fieldName}
          required={isReq}
          value={val}
          onChange={(e) => updateCustomValue(cf.id, e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
        />
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={admission?.page_title || 'Online Admission'}
        description={admission?.description}
      />

      <section className="bg-emerald-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <GraduationCap className="h-4 w-4" />
            Admissions Portal
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold">
            {admission?.title || admission?.page_title || 'Online Admission & Status'}
          </h1>
          {admission?.description && (
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-emerald-100">
              {admission.description}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                activeTab === 'apply'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              Apply Online
            </button>
            <button
              type="button"
              onClick={() => setSearchParams({ tab: 'status' })}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                activeTab === 'status'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              Track Admission Status
            </button>
            {admission?.application_form_url && (
              <a
                href={admission.application_form_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
              >
                <Download className="h-4 w-4" />
                <span>Download Offline PDF Form</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {activeTab === 'status' ? (
          <AdmissionStatusPanel initialRef={searchParams.get('ref') || ''} />
        ) : (
          <>
            {submittedData && (
              <div className="mb-8 rounded-2xl border border-emerald-300 bg-emerald-50 p-6 shadow-xs">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
                  <div className="flex-1">
                    <h2 className="font-display text-xl font-bold text-emerald-950">
                      Admission Application Submitted Successfully!
                    </h2>
                    <p className="mt-1 text-sm text-emerald-800">
                      Please save your Reference Number to track your admission status online.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <div className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 font-mono text-lg font-extrabold text-emerald-900">
                        {submittedData.reference_no || 'Submitted'}
                      </div>
                      {submittedData.reference_no && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(submittedData.reference_no);
                              setCopied(true);
                              setTimeout(() => setCopied(false), 2000);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                          >
                            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            <span>{copied ? 'Copied' : 'Copy Reference No'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSearchParams({
                                tab: 'status',
                                ref: submittedData.reference_no
                              })
                            }
                            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                          >
                            Track This Application →
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isLoading ? (
              <SectionSkeleton cards={3} />
            ) : !isSynced || !admission ? (
              <SyncEmptyState
                title="Admission form configuration syncing soon"
                description="Class lists, categories, and admission form fields load locally from /cms-sync/bundle.json. You can still track an existing application using the Track Admission Status tab."
              />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Fallback essential academic/student fields if not included in student_fields */}
                {(!hasClassField || !hasSectionField || !hasCategoryField || !hasFirstNameField) && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-5">
                      Core Application Details
                    </h2>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {!hasFirstNameField && (
                        <div>
                          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                            First Name <span className="text-rose-600">*</span>
                          </label>
                          <input
                            type="text"
                            name="first_name"
                            required
                            value={values.first_name || ''}
                            onChange={(e) => updateValue('first_name', e.target.value)}
                            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                      )}
                      {!hasClassField &&
                        renderStudentField({
                          id: 'core-class',
                          name: 'class_id',
                          label: 'Class',
                          field_type: 'select',
                          required: 1
                        })}
                      {!hasSectionField &&
                        renderStudentField({
                          id: 'core-section',
                          name: 'section',
                          label: 'Section',
                          field_type: 'select',
                          required: 0
                        })}
                      {!hasCategoryField &&
                        renderStudentField({
                          id: 'core-category',
                          name: 'category',
                          label: 'Category',
                          field_type: 'select',
                          required: 0
                        })}
                    </div>
                  </div>
                )}

                {/* Dynamic Student Fields grouped by section */}
                {Object.entries(groupedStudentFields).map(([secKey, list]) => {
                  if (!list.length) return null;
                  return (
                    <div
                      key={secKey}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                      <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-5">
                        {SECTION_LABELS[secKey] || formatSubFieldLabel(secKey)}
                      </h2>
                      <div className="grid gap-5 sm:grid-cols-2">
                        {list.map((field) => renderStudentField(field))}
                      </div>
                    </div>
                  );
                })}

                {/* Dynamic Custom Fields */}
                {visibleCustomFields.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-5">
                      Additional Information
                    </h2>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {visibleCustomFields.map((cf) => renderCustomField(cf))}
                    </div>
                  </div>
                )}

                {/* Fee Elements Info */}
                {admission.fee_elements && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
                    <h3 className="flex items-center gap-2 font-display text-base font-bold text-amber-950">
                      <FileText className="h-4 w-4 text-amber-700" />
                      Admission Fee Details
                    </h3>
                    <div
                      className="mt-2 text-sm text-amber-900 leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: safeHtmlContent(
                          typeof admission.fee_elements === 'string'
                            ? admission.fee_elements
                            : JSON.stringify(admission.fee_elements)
                        )
                      }}
                    />
                  </div>
                )}

                {/* Terms & Conditions */}
                {admission.terms_conditions_description && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {admission.terms_conditions_title || 'Terms & Conditions'}
                    </h3>
                    <div
                      className="mt-2 max-h-48 overflow-y-auto rounded-xl bg-slate-50 p-4 text-xs text-slate-600 leading-relaxed border border-slate-100"
                      dangerouslySetInnerHTML={{
                        __html: safeHtmlContent(admission.terms_conditions_description)
                      }}
                    />
                    <label className="mt-4 flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                      />
                      <span>I have read and agree to the admission terms and conditions.</span>
                    </label>
                  </div>
                )}

                {submitError && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                    <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-8 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>{submitting ? 'Submitting Application...' : 'Submit Admission Form'}</span>
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </section>
    </>
  );
}
