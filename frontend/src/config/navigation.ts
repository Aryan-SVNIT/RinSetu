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
  view?: 'overview' | 'cases'
}

export const navigationItems: NavigationItem[] = [
  { label: 'Overview', icon: LayoutDashboard, view: 'overview' },
  { label: 'Cases', icon: ClipboardList, view: 'cases' },
  { label: 'Borrowers', icon: Users },
  { label: 'Institutions', icon: Building2 },
  { label: 'Recovery activity', icon: Activity },
  { label: 'Settings', icon: Settings },
]
