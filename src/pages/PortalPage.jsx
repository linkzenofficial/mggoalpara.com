import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Download,
  FileSpreadsheet,
  GraduationCap,
  IdCard,
  Loader2,
  Printer,
  Search
} from 'lucide-react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { useCms } from '../context/CmsContext';
import {
  getAdmitCard,
  getMarksheet,
  getMarksheetPdfUrl,
  getStudentExams
} from '../services/cmsClient';
import { formatDate, safeHtmlContent } from '../utils/formatters';
import SeoHead from '../components/SeoHead';
import SmartImage from '../components/SmartImage';

export default function PortalPage({ defaultTab = 'admit-card' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { sections, isSynced, contact } = useCms();

  const resolvedTab = useMemo(() => {
    if (location.pathname.includes('marksheet')) return 'marksheet';
    if (location.pathname.includes('admit-card')) return 'admit-card';
    return defaultTab;
  }, [location.pathname, defaultTab]);

  const [tab, setTab] = useState(resolvedTab);
  useEffect(() => {
    setTab(resolvedTab);
  }, [resolvedTab]);

  // Admit Card State
  const examsList = useMemo(
    () => (Array.isArray(sections.admit_card_exams) ? sections.admit_card_exams : []),
    [sections.admit_card_exams]
  );
  const [rollNo, setRollNo] = useState('');
  const [examId, setExamId] = useState('');
  const [admitLoading, setAdmitLoading] = useState(false);
  const [admitError, setAdmitError] = useState('');
  const [admitData, setAdmitData] = useState(null);

  // Marksheet State
  const [registerNo, setRegisterNo] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [studentExamsLoading, setStudentExamsLoading] = useState(false);
  const [studentExamsError, setStudentExamsError] = useState('');
  const [studentProfile, setStudentProfile] = useState(null);
  const [studentExams, setStudentExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [marksheetLoading, setMarksheetLoading] = useState(false);
  const [marksheetError, setMarksheetError] = useState('');
  const [marksheetData, setMarksheetData] = useState(null);

  function switchTab(nextTab) {
    setTab(nextTab);
    if (nextTab === 'marksheet') {
      navigate('/marksheet');
    } else {
      navigate('/admit-card');
    }
  }

  async function handleAdmitCardLookup(e) {
    e.preventDefault();
    if (!rollNo.trim() || !String(examId).trim()) {
      setAdmitError('Please enter your Roll / Register Number and select an Exam.');
      return;
    }
    setAdmitLoading(true);
    setAdmitError('');
    setAdmitData(null);
    try {
      const res = await getAdmitCard({
        roll_no: rollNo.trim(),
        exam_id: String(examId).trim()
      });
      setAdmitData(res.data || res);
    } catch (err) {
      setAdmitError(err?.message || 'Admit card not found for the given details.');
    } finally {
      setAdmitLoading(false);
    }
  }

  async function handleFindStudentExams(e) {
    e.preventDefault();
    if (!registerNo.trim()) {
      setStudentExamsError('Please enter your Student Register Number.');
      return;
    }
    setStudentExamsLoading(true);
    setStudentExamsError('');
    setMarksheetError('');
    setMarksheetData(null);
    setStudentExams([]);
    setStudentProfile(null);

    try {
      const res = await getStudentExams(registerNo.trim(), sessionId.trim() || undefined);
      const data = res.data || res;
      setStudentProfile(data.student || null);
      const list = Array.isArray(data.exams) ? data.exams : [];
      setStudentExams(list);
      if (list.length > 0) {
        setSelectedExamId(String(list[0].id));
      } else {
        setSelectedExamId('');
      }
    } catch (err) {
      setStudentExamsError(err?.message || 'Unable to fetch exams for this Register Number.');
    } finally {
      setStudentExamsLoading(false);
    }
  }

  async function handleLoadMarksheet(overrideExamId) {
    if (!registerNo.trim()) {
      setMarksheetError('Please enter your Register Number first.');
      return;
    }
    const targetExamId = overrideExamId !== undefined ? overrideExamId : selectedExamId;
    setMarksheetLoading(true);
    setMarksheetError('');
    setMarksheetData(null);

    try {
      const res = await getMarksheet({
        register_no: registerNo.trim(),
        exam_id: targetExamId || undefined,
        session_id: sessionId.trim() || undefined
      });
      setMarksheetData(res.data || res);
    } catch (err) {
      setMarksheetError(err?.message || 'Unable to load marksheet for the selected exam.');
    } finally {
      setMarksheetLoading(false);
    }
  }

  const pdfDownloadUrl = useMemo(() => {
    if (!registerNo.trim()) return '#';
    return getMarksheetPdfUrl({
      register_no: registerNo.trim(),
      exam_id: selectedExamId || undefined,
      session_id: sessionId.trim() || undefined
    });
  }, [registerNo, selectedExamId, sessionId]);

  return (
    <>
      <SeoHead
        title={tab === 'marksheet' ? 'Marksheet Portal' : 'Admit Card Portal'}
        description="Live Student Portal for downloading examination Admit Cards, checking Exam Results, and downloading Marksheet PDFs."
      />

      <section className="no-print bg-emerald-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <GraduationCap className="h-4 w-4" />
            Student Services
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold">
            Student Examination Portal
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-emerald-100">
            Generate printable Admit Cards and view or download official Examination Marksheets directly from the school ERP.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => switchTab('admit-card')}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                tab === 'admit-card'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <IdCard className="h-4 w-4" />
              <span>Admit Card</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab('marksheet')}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                tab === 'marksheet'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Marksheet &amp; PDF</span>
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {tab === 'admit-card' ? (
          <div className="space-y-8">
            <div className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Download Examination Admit Card
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Exam dropdown loads locally from synced CMS; admit card data is fetched live from ERP.
              </p>

              <form onSubmit={handleAdmitCardLookup} className="mt-6 grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Roll No / Register No <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="Enter Roll No or Register No"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Examination <span className="text-rose-600">*</span>
                  </label>
                  {isSynced && examsList.length > 0 ? (
                    <select
                      required
                      value={examId}
                      onChange={(e) => setExamId(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                    >
                      <option value="">Select Exam</option>
                      {examsList.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div>
                      <input
                        type="text"
                        required
                        value={examId}
                        onChange={(e) => setExamId(e.target.value)}
                        placeholder="Enter Exam ID (Exam list syncing soon)"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="sm:col-span-3 flex items-end">
                  <button
                    type="submit"
                    disabled={admitLoading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {admitLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    <span>Get Admit Card</span>
                  </button>
                </div>
              </form>

              {admitError && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  <span>{admitError}</span>
                </div>
              )}
            </div>

            {/* Printable Admit Card Output */}
            {admitData && (
              <div className="print-container rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8">
                <div className="no-print mb-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Print Admit Card</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b-2 border-emerald-800 pb-5">
                  <div className="flex items-center gap-4">
                    <SmartImage
                      src={admitData.school_details?.logo_url || SCHOOL_CONFIG.logoUrl}
                      alt={SCHOOL_CONFIG.schoolName}
                      fallbackType="logo"
                      className="h-16 w-16 rounded-full object-contain border border-slate-200 p-1"
                    />
                    <div>
                      <h3 className="font-display text-xl font-extrabold text-emerald-950">
                        {admitData.school_details?.school_name || SCHOOL_CONFIG.schoolName}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {admitData.school_details?.address || contact.address}
                      </p>
                      <p className="mt-1 inline-block rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold uppercase text-emerald-900">
                        Admit Card — {admitData.exam?.name || 'Examination'}
                      </p>
                    </div>
                  </div>
                  {admitData.student?.photo_url && (
                    <SmartImage
                      src={admitData.student.photo_url}
                      alt={admitData.student.name || 'Student'}
                      fallbackType="person"
                      className="h-24 w-20 rounded-lg border border-slate-300 object-cover"
                    />
                  )}
                </div>

                <dl className="mt-6 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Student Name</dt>
                    <dd className="font-bold text-slate-900">
                      {admitData.student?.name || admitData.student?.full_name || '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Roll No</dt>
                    <dd className="font-bold text-slate-900">
                      {admitData.student?.roll_no || admitData.student?.roll || rollNo}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Register No</dt>
                    <dd className="font-bold text-slate-900">
                      {admitData.student?.register_no || '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Class &amp; Section</dt>
                    <dd className="font-bold text-slate-900">
                      {[admitData.student?.class_name, admitData.student?.section_name]
                        .filter(Boolean)
                        .join(' - ') || '-'}
                    </dd>
                  </div>
                  {admitData.student?.father_name && (
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Father&apos;s Name</dt>
                      <dd className="font-bold text-slate-900">{admitData.student.father_name}</dd>
                    </div>
                  )}
                  {admitData.student?.dob && (
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Date of Birth</dt>
                      <dd className="font-bold text-slate-900">{formatDate(admitData.student.dob)}</dd>
                    </div>
                  )}
                </dl>

                {Array.isArray(admitData.timetable) && admitData.timetable.length > 0 && (
                  <div className="mt-6 overflow-x-auto">
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-700">
                      Examination Timetable
                    </h4>
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-300 bg-emerald-50 text-xs uppercase text-emerald-950">
                          <th className="px-4 py-2.5 font-bold">Subject</th>
                          <th className="px-4 py-2.5 font-bold">Date</th>
                          <th className="px-4 py-2.5 font-bold">Time</th>
                          <th className="px-4 py-2.5 font-bold">Hall / Room</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {admitData.timetable.map((row, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-2.5 font-semibold text-slate-900">
                              {row.subject_name || row.subject || '-'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700">
                              {formatDate(row.date || row.exam_date) || '-'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700">
                              {row.time ||
                                [row.start_time, row.end_time].filter(Boolean).join(' - ') ||
                                '-'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700">
                              {row.hall_no || row.room || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="mt-10 flex items-end justify-between border-t border-slate-200 pt-6 text-xs text-slate-500">
                  <span>Generated via {SCHOOL_CONFIG.domain}</span>
                  <div className="text-right">
                    <div className="h-8 border-b border-slate-400 w-40 mb-1" />
                    <span className="font-semibold text-slate-700">Controller of Examinations</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Student Marksheet &amp; Result Portal
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Enter your Register Number to list available exams, view your marksheet, or download the official PDF.
              </p>

              <form onSubmit={handleFindStudentExams} className="mt-6 grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Register Number <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={registerNo}
                    onChange={(e) => setRegisterNo(e.target.value)}
                    placeholder="Enter Student Register No"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Session ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={sessionId}
                    onChange={(e) => setSessionId(e.target.value)}
                    placeholder="e.g. 2026"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3 flex items-end gap-2">
                  <button
                    type="submit"
                    disabled={studentExamsLoading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {studentExamsLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    <span>Find Exams</span>
                  </button>
                </div>
              </form>

              {registerNo.trim() && studentExams.length === 0 && !studentExamsLoading && (
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => handleLoadMarksheet('')}
                    disabled={marksheetLoading}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    {marksheetLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Load Latest Marksheet Directly</span>
                  </button>
                  <a
                    href={pdfDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Marksheet PDF</span>
                  </a>
                </div>
              )}

              {studentExamsError && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  <span>{studentExamsError}</span>
                </div>
              )}

              {/* Exam Selection Bar once student_exams succeeds */}
              {studentExams.length > 0 && (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  {studentProfile && (
                    <p className="mb-3 text-sm font-bold text-emerald-950">
                      Student: {studentProfile.name || studentProfile.full_name || registerNo}{' '}
                      {studentProfile.class_name && `(${studentProfile.class_name})`}
                    </p>
                  )}
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="flex-1 min-w-[220px]">
                      <label className="mb-1 block text-xs font-bold uppercase text-emerald-900">
                        Select Examination
                      </label>
                      <select
                        value={selectedExamId}
                        onChange={(e) => setSelectedExamId(e.target.value)}
                        className="w-full rounded-xl border border-emerald-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                      >
                        {studentExams.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLoadMarksheet()}
                      disabled={marksheetLoading}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {marksheetLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="h-4 w-4" />
                      )}
                      <span>View Marksheet</span>
                    </button>
                    <a
                      href={pdfDownloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download PDF</span>
                    </a>
                  </div>
                </div>
              )}

              {marksheetError && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  <span>{marksheetError}</span>
                </div>
              )}
            </div>

            {/* Marksheet Display */}
            {marksheetData && (
              <div className="print-container rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8">
                <div className="no-print mb-5 flex flex-wrap justify-end gap-2">
                  <a
                    href={marksheetData.pdf_url || pdfDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Marksheet PDF</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Print Marksheet</span>
                  </button>
                </div>

                {marksheetData.marksheet_html ? (
                  <div
                    className="overflow-x-auto"
                    dangerouslySetInnerHTML={{
                      __html: safeHtmlContent(marksheetData.marksheet_html)
                    }}
                  />
                ) : (
                  <>
                    <div className="flex items-center gap-4 border-b-2 border-emerald-800 pb-5">
                      <SmartImage
                        src={SCHOOL_CONFIG.logoUrl}
                        alt={SCHOOL_CONFIG.schoolName}
                        fallbackType="logo"
                        className="h-14 w-14 rounded-full object-contain border border-slate-200 p-1"
                      />
                      <div>
                        <h3 className="font-display text-xl font-extrabold text-emerald-950">
                          {SCHOOL_CONFIG.schoolName}
                        </h3>
                        <p className="text-xs text-slate-600">{contact.address}</p>
                        <p className="mt-1 inline-block rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold uppercase text-emerald-900">
                          Statement of Marks
                        </p>
                      </div>
                    </div>

                    {marksheetData.student && (
                      <dl className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3 text-sm">
                        <div>
                          <dt className="text-xs font-semibold text-slate-500">Student Name</dt>
                          <dd className="font-bold text-slate-900">
                            {marksheetData.student.name || marksheetData.student.full_name || '-'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-slate-500">Register No</dt>
                          <dd className="font-bold text-slate-900">
                            {marksheetData.student.register_no || registerNo}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-slate-500">Class &amp; Section</dt>
                          <dd className="font-bold text-slate-900">
                            {[
                              marksheetData.student.class_name,
                              marksheetData.student.section_name
                            ]
                              .filter(Boolean)
                              .join(' - ') || '-'}
                          </dd>
                        </div>
                      </dl>
                    )}

                    {Array.isArray(marksheetData.subjects) && marksheetData.subjects.length > 0 && (
                      <div className="mt-6 overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-300 bg-emerald-50 text-xs uppercase text-emerald-950">
                              <th className="px-4 py-2.5 font-bold">Subject</th>
                              <th className="px-4 py-2.5 font-bold">Max Marks</th>
                              <th className="px-4 py-2.5 font-bold">Marks Obtained</th>
                              <th className="px-4 py-2.5 font-bold">Grade</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {marksheetData.subjects.map((sub, idx) => (
                              <tr key={idx}>
                                <td className="px-4 py-2.5 font-semibold text-slate-900">
                                  {sub.subject_name || sub.name || '-'}
                                </td>
                                <td className="px-4 py-2.5 text-slate-700">
                                  {sub.full_marks ?? sub.max_marks ?? '-'}
                                </td>
                                <td className="px-4 py-2.5 font-bold text-slate-900">
                                  {sub.obtained_marks ?? sub.marks ?? '-'}
                                </td>
                                <td className="px-4 py-2.5 text-slate-700">{sub.grade || '-'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="mt-6 grid gap-4 rounded-xl bg-emerald-950 p-4 text-white sm:grid-cols-4">
                      <div>
                        <span className="text-xs text-emerald-300">Total Marks</span>
                        <p className="text-lg font-bold">{marksheetData.total_marks ?? '-'}</p>
                      </div>
                      <div>
                        <span className="text-xs text-emerald-300">Percentage</span>
                        <p className="text-lg font-bold">
                          {marksheetData.percentage !== undefined
                            ? `${marksheetData.percentage}%`
                            : '-'}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-emerald-300">Grade / Result</span>
                        <p className="text-lg font-bold">{marksheetData.grade || '-'}</p>
                      </div>
                      <div>
                        <span className="text-xs text-emerald-300">Rank</span>
                        <p className="text-lg font-bold">{marksheetData.rank || '-'}</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
