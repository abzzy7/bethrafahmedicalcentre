import { useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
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
            Meet our multidisciplinary clinical team. Note: placeholder profiles are shown until
            official doctor photographs and biographies are entered via the Administrator Dashboard.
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
              {filteredDoctors.map((doc) => (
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
                    <p className="text-xs text-[#4B5D59] mt-0.5">{doc.designation}</p>
                    <p className="mt-4 text-sm leading-relaxed text-[#4B5D59] flex-1">{doc.bio}</p>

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
                            {doc.availableSlots.length > 4 ? ` +${doc.availableSlots.length - 4}` : ''}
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
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
