import {
  Ambulance,
  Baby,
  Flower2,
  HeartHandshake,
  Microscope,
  Pill,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';

interface ServiceIconProps {
  name: string;
  className?: string;
}

export function ServiceIcon({ name, className = 'w-5 h-5' }: ServiceIconProps) {
  switch (name) {
    case 'Stethoscope':
      return <Stethoscope className={className} strokeWidth={1.75} />;
    case 'Baby':
      return <Baby className={className} strokeWidth={1.75} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} strokeWidth={1.75} />;
    case 'Sparkles':
      return <Flower2 className={className} strokeWidth={1.75} />;
    case 'Users':
      return <Users className={className} strokeWidth={1.75} />;
    case 'Microscope':
      return <Microscope className={className} strokeWidth={1.75} />;
    case 'Pill':
      return <Pill className={className} strokeWidth={1.75} />;
    case 'Ambulance':
      return <Ambulance className={className} strokeWidth={1.75} />;
    default:
      return <ShieldCheck className={className} strokeWidth={1.75} />;
  }
}
