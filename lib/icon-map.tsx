import { Scale, Building2, Briefcase, FileText, Users, Shield, Landmark, Gavel, Handshake, LucideIcon } from 'lucide-react'

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  scale: Scale,
  building: Building2,
  briefcase: Briefcase,
  'file-text': FileText,
  users: Users,
  shield: Shield,
  landmark: Landmark,
  gavel: Gavel,
  handshake: Handshake,
}

export function getServiceIcon(key: string): LucideIcon {
  return SERVICE_ICONS[key] ?? Scale
}
