import {
  Activity,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react'

export type NavigationItem = {
  label: string
  icon: LucideIcon
}

export const navigationItems: NavigationItem[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Cases', icon: ClipboardList },
  { label: 'Borrowers', icon: Users },
  { label: 'Institutions', icon: Building2 },
  { label: 'Recovery activity', icon: Activity },
  { label: 'Settings', icon: Settings },
]
