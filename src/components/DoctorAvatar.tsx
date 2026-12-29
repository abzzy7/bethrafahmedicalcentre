import { useState } from 'react';
import { Doctor } from '../types';
import { getInitials } from '../utils/format';

interface DoctorAvatarProps {
  doctor: Pick<Doctor, 'name' | 'photoUrl' | 'specialty'>;
  className?: string;
}

export function DoctorAvatar({ doctor, className = 'w-full h-full' }: DoctorAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!doctor.photoUrl || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#073F35] text-white select-none p-6 text-center ${className}`}
        aria-label={doctor.name}
      >
        <span className="font-display text-3xl font-semibold tracking-wide text-[#C4A84A]">
          {getInitials(doctor.name)}
        </span>
        <span className="mt-2 text-xs text-white/75 tracking-wide">{doctor.specialty}</span>
      </div>
    );
  }

  return (
    <img
      src={doctor.photoUrl}
      alt={`Portrait of ${doctor.name}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover object-top ${className}`}
    />
  );
}
