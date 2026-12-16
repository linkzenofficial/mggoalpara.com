import { FileCheck2 } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import AdmissionStatusPanel from '../components/AdmissionStatusPanel';

export default function AdmissionStatusPage() {
  return (
    <>
      <SeoHead
        title="Track Admission Status"
        description="Check live admission application status at M. G. SENIOR SECONDARY SCHOOL using your Reference Number."
      />

      <section className="bg-emerald-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <FileCheck2 className="h-4 w-4" />
            Live ERP Verification
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold">
            Admission Status Lookup
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-emerald-100">
            Enter the Reference Number provided during online application submission to check real-time review status.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <AdmissionStatusPanel />
      </section>
    </>
  );
}
