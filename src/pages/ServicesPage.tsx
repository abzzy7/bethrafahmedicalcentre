import { useState } from 'react';
import { ArrowRight, Check, Clock, Search } from 'lucide-react';
import { BookingPrefill, Department } from '../types';
import { SafeImage } from '../components/SafeImage';
import { ServiceIcon } from '../components/ServiceIcon';

interface ServicesPageProps {
  departments: Department[];
  onBookWithPrefill: (prefill: BookingPrefill) => void;
}

export function ServicesPage({ departments, onBookWithPrefill }: ServicesPageProps) {
  const [queryText, setQueryText] = useState('');

  const activeDepartments = departments.filter((d) => d.active);
  const filtered = activeDepartments.filter((d) => {
    const q = queryText.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.shortDescription.toLowerCase().includes(q) ||
      d.fullDescription.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-[#073F35] text-white py-14 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#C4A84A] tracking-wide mb-3">
            Specialist Healthcare
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold max-w-3xl">
            Medical services & departments
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed">
            Explore our active departments below. Select any service to book a consultation request
            with our team.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#073F35]/10">
            <p className="text-sm text-[#4B5D59] tabular-nums">
              Showing <strong className="text-[#073F35]">{filtered.length}</strong> active{' '}
              {filtered.length === 1 ? 'department' : 'departments'}
            </p>
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#4B5D59] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search medical services..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm text-[#142522] placeholder:text-[#6B7E7A] focus:outline-none focus:border-[#075B59]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-xl text-[#073F35]">No matching services found</p>
              <p className="mt-2 text-sm text-[#4B5D59]">
                Try clearing your search or contact reception directly for specialist enquiries.
              </p>
              <button
                type="button"
                onClick={() => setQueryText('')}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#073F35] text-white text-sm font-semibold cursor-pointer"
              >
                Show All Services
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#073F35]/10">
              {filtered.map((dept, index) => (
                <article
                  key={dept.id}
                  className="py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
                >
                  <div className="lg:col-span-5">
                    {dept.image ? (
                      <div className="rounded-xl overflow-hidden aspect-[4/3] bg-[#F0F8F5]">
                        <SafeImage
                          src={dept.image}
                          alt={dept.name}
                          className="w-full h-full object-cover"
                          fallbackTitle={dept.name}
                        />
                      </div>
                    ) : (
                      <div className="rounded-xl aspect-[4/3] bg-[#F0F8F5] border border-[#073F35]/10 p-8 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-[#937721] tabular-nums">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <div className="w-12 h-12 rounded-xl bg-white text-[#073F35] flex items-center justify-center">
                            <ServiceIcon name={dept.icon} className="w-6 h-6" />
                          </div>
                        </div>
                        <div>
                          <div className="h-[2px] w-14 bg-[#C4A84A] mb-4" aria-hidden="true" />
                          <p className="font-display text-2xl font-semibold text-[#073F35]">
                            {dept.name}
                          </p>
                          <p className="mt-2 text-xs text-[#4B5D59] inline-flex items-center gap-1.5 tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-[#937721]" />
                            Typical consultation: {dept.defaultDurationMinutes} mins
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex items-center gap-3 text-xs text-[#937721] font-medium">
                      <ServiceIcon name={dept.icon} className="w-4 h-4" />
                      <span>Department {String(index + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        Est. {dept.defaultDurationMinutes} min consultation
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#073F35]">
                      {dept.name}
                    </h2>

                    <p className="text-base leading-relaxed text-[#4B5D59]">
                      {dept.fullDescription}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#073F35] font-sans mb-3">
                          Key benefits
                        </h3>
                        <ul className="space-y-2">
                          {dept.benefits.map((benefit) => (
                            <li
                              key={benefit}
                              className="flex items-start gap-2 text-sm text-[#4B5D59]"
                            >
                              <Check className="w-4 h-4 text-[#075B59] shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-[#F0F8F5] rounded-xl p-5">
                        <h3 className="text-sm font-semibold text-[#073F35] font-sans mb-2">
                          What to expect
                        </h3>
                        <p className="text-sm leading-relaxed text-[#4B5D59]">
                          {dept.whatToExpect}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => onBookWithPrefill({ departmentId: dept.id })}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] transition-colors cursor-pointer"
                      >
                        Book This Service
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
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
