import { useState } from 'react';
import { Calendar, Clock, GraduationCap, X } from 'lucide-react';
import { BookingPrefill, Department, Doctor } from '../types';
import { DoctorAvatar } from '../components/DoctorAvatar';

interface SpecialistsPageProps {
  doctors: Doctor[];
  departments: Department[];
  onBookWithPrefill: (prefill: BookingPrefill) => void;
}

export function SpecialistsPage({
  doctors,
  departments,
  onBookWithPrefill,
}: SpecialistsPageProps) {
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  const activeDoctors = doctors.filter((d) => d.active);
  const deptOptions = departments.filter((d) =>
    activeDoctors.some((doc) => doc.departmentId === d.id)
  );

  const filteredDoctors =
    selectedDept === 'all'
      ? activeDoctors
      : activeDoctors.filter((d) => d.departmentId === selectedDept);

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-[#073F35] text-white py-14 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#C4A84A] tracking-wide mb-3">
            Medical Team
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold max-w-3xl">
            Our specialists
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed">
            Meet our clinical leadership and multidisciplinary medical team. Additional specialist
            profiles can be updated anytime from the Administrator Dashboard.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Interactive Department Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-[#073F35]/10">
            <button
              type="button"
              onClick={() => setSelectedDept('all')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedDept === 'all'
                  ? 'bg-[#073F35] text-white'
                  : 'bg-[#F0F8F5] text-[#073F35] hover:bg-[#e1f0ea]'
              }`}
            >
              All Specialists
            </button>
            {deptOptions.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => setSelectedDept(dept.id)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedDept === dept.id
                    ? 'bg-[#073F35] text-white'
                    : 'bg-[#F0F8F5] text-[#073F35] hover:bg-[#e1f0ea]'
                }`}
              >
                {dept.name}
              </button>
            ))}
          </div>

          {filteredDoctors.length === 0 ? (
            <div className="py-16 text-center text-[#4B5D59]">
              No specialists listed under this department yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredDoctors.map((doc) => {
                const hasLongBio = doc.bio.length > 220 || doc.bio.includes('\n');
                const bioPreview = doc.bio.split('\n\n')[0];
                return (
                  <article
                    key={doc.id}
                    className="bg-white border border-[#073F35]/12 rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/4] overflow-hidden bg-[#073F35]">
                      <DoctorAvatar doctor={doc} className="w-full h-full" />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <p className="text-xs font-medium text-[#937721]">{doc.specialty}</p>
                      <h2 className="mt-1 font-display text-2xl font-semibold text-[#073F35]">
                        {doc.name}
                      </h2>
                      <p className="text-xs text-[#4B5D59] mt-0.5 leading-snug">
                        {doc.designation}
                      </p>
                      <div className="mt-4 flex-1">
                        <p className="text-sm leading-relaxed text-[#4B5D59] line-clamp-4">
                          {bioPreview}
                        </p>
                        {hasLongBio && (
                          <button
                            type="button"
                            onClick={() => setSelectedDoctor(doc)}
                            className="mt-2 text-xs font-semibold text-[#075B59] hover:text-[#073F35] underline underline-offset-2 cursor-pointer"
                          >
                            Read Full Biography
                          </button>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#073F35]/10 space-y-2 text-xs text-[#4B5D59]">
                        <div className="flex items-start gap-2">
                          <Calendar className="w-3.5 h-3.5 text-[#937721] shrink-0 mt-0.5" />
                          <span>
                            Clinic days:{' '}
                            <strong className="text-[#073F35]">
                              {doc.availableDays.join(', ') || 'By schedule'}
                            </strong>
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Clock className="w-3.5 h-3.5 text-[#937721] shrink-0 mt-0.5" />
                          <span>
                            Slots:{' '}
                            <span className="tabular-nums">
                              {doc.availableSlots.slice(0, 4).join(' · ')}
                              {doc.availableSlots.length > 4
                                ? ` +${doc.availableSlots.length - 4}`
                                : ''}
                            </span>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onBookWithPrefill({ departmentId: doc.departmentId, doctorId: doc.id })
                        }
                        className="mt-6 w-full py-3 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] transition-colors cursor-pointer"
                      >
                        Book Consultation
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Full Doctor Biography Modal */}
      {selectedDoctor && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doctor-bio-modal-title"
          onClick={() => setSelectedDoctor(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#073F35] text-white p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden shrink-0 border-2 border-[#C4A84A]/60 bg-[#052E27]">
                <DoctorAvatar doctor={selectedDoctor} className="w-full h-full" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#C4A84A] tracking-wide">
                  {selectedDoctor.specialty}
                </p>
                <h2
                  id="doctor-bio-modal-title"
                  className="font-display text-2xl sm:text-3xl font-semibold mt-1"
                >
                  {selectedDoctor.name}
                </h2>
                <p className="text-sm text-white/85 mt-1.5 leading-snug">
                  {selectedDoctor.designation}
                </p>
                {selectedDoctor.qualifications && !selectedDoctor.isPlaceholder && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#F0F8F5]">
                    <GraduationCap className="w-4 h-4 text-[#C4A84A] shrink-0" />
                    <span>{selectedDoctor.qualifications}</span>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoctor(null)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0 self-start cursor-pointer"
                aria-label="Close biography"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-4 text-sm sm:text-[15px] text-[#394A47] leading-relaxed">
                {selectedDoctor.bio
                  .split(/\n\s*\n/)
                  .map((para) => para.trim())
                  .filter(Boolean)
                  .map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
              </div>

              <div className="pt-5 border-t border-[#073F35]/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#4B5D59]">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-[#937721] shrink-0 mt-0.5" />
                  <span>
                    Clinic days:{' '}
                    <strong className="text-[#073F35]">
                      {selectedDoctor.availableDays.join(', ') || 'By schedule'}
                    </strong>
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#937721] shrink-0 mt-0.5" />
                  <span className="tabular-nums">
                    Slots: {selectedDoctor.availableSlots.join(' · ')}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDoctor(null)}
                  className="px-5 py-2.5 rounded-lg border border-[#073F35]/20 text-sm font-medium text-[#073F35] hover:bg-[#F0F8F5] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const doc = selectedDoctor;
                    setSelectedDoctor(null);
                    onBookWithPrefill({ departmentId: doc.departmentId, doctorId: doc.id });
                  }}
                  className="px-6 py-2.5 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] cursor-pointer"
                >
                  Book Consultation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
