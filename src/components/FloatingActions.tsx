import { useState } from 'react';
import { ChevronUp, MessageCircle, PhoneCall, X } from 'lucide-react';
import { SiteSettings } from '../types';

interface FloatingActionsProps {
  settings: SiteSettings;
}

export function FloatingActions({ settings }: FloatingActionsProps) {
  const [showEmergency, setShowEmergency] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2 no-print">
      {showEmergency && (
        <div className="bg-white border border-[#073F35]/15 rounded-xl shadow-lg p-4 w-72 text-left animate-modal-enter">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h4 className="text-sm font-semibold text-[#B92D2D] font-sans">Emergency Contact</h4>
              <p className="text-xs text-[#4B5D59] mt-0.5">
                For urgent care, call immediately rather than waiting for an online booking.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowEmergency(false)}
              className="p-1 rounded hover:bg-[#F0F8F5] text-[#4B5D59] cursor-pointer"
              aria-label="Close emergency numbers"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2 pt-2 border-t border-[#073F35]/10">
            <a
              href={`tel:${settings.primaryPhone}`}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F0F8F5] hover:bg-[#e1f1eb] text-sm font-semibold text-[#073F35] tabular-nums transition-colors"
            >
              <span>Primary Line</span>
              <span>{settings.primaryPhone}</span>
            </a>
            <a
              href={`tel:${settings.secondaryPhone}`}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F0F8F5] hover:bg-[#e1f1eb] text-sm font-semibold text-[#073F35] tabular-nums transition-colors"
            >
              <span>Secondary Line</span>
              <span>{settings.secondaryPhone}</span>
            </a>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowEmergency((prev) => !prev)}
          className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#B92D2D] text-[#B92D2D] shadow-md hover:bg-[#992222] hover:text-[#992222] transition-transform hover:-translate-y-0.5 cursor-pointer bmc-urgent-ring"
          aria-label="Emergency contact numbers"
          title="Emergency contact"
        >
          <PhoneCall className="w-4 h-4 text-white relative z-10" />
        </button>

        <a
          href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
            'Hello Bethrafah Medical Centre, I would like to make an enquiry.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="relative inline-flex items-center gap-2 px-3.5 h-10 rounded-lg bg-[#0D7563] text-white text-xs font-semibold shadow-md hover:bg-[#075B59] transition-transform hover:-translate-y-0.5 whitespace-nowrap bmc-wa-ring"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Chat on WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#073F35] text-white shadow-md hover:bg-[#075B59] transition-colors cursor-pointer"
          aria-label="Back to top"
          title="Back to top"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
