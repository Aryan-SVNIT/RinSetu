import {
  LayoutDashboard, Folders, Users, Wallet, Handshake, MessagesSquare,
  ChartColumn, ListChecks, Settings, type LucideIcon,
} from 'lucide-react'

import type { ComponentType } from 'react'
import { OverviewPage } from '../pages/OverviewPage'
import { CasesPage } from '../pages/CasesPage'
import { AgentsPage } from '../pages/AgentsPage'
import { PaymentsPage } from '../pages/PaymentsPage'
import { PromisesPage } from '../pages/PromisesPage'
import { OutreachPage } from '../pages/OutreachPage'
import { AnalyticsPage } from '../pages/AnalyticsPage'
import { AuditLogsPage } from '../pages/AuditLogsPage'
import { SettingsPage } from '../pages/SettingsPage'

export type NavigationItem = { label: string; path: string; icon: LucideIcon; title: string; Page: ComponentType<{ title: string }> }
type NavigationGroup = { label: string; items: NavigationItem[] }

export const navigation: NavigationGroup[] = [
  { label: 'Workspace', items: [
    { label: 'Dashboard', title: 'Recovery Overview', Page: OverviewPage, path: '/dashboard', icon: LayoutDashboard },
    { label: 'Cases', title: 'Recovery Cases', Page: CasesPage, path: '/cases', icon: Folders },
    { label: 'Agents', title: 'Field Agents', Page: AgentsPage, path: '/agents', icon: Users },
    { label: 'Payments', title: 'Collections', Page: PaymentsPage, path: '/payments', icon: Wallet },
    { label: 'Promises', title: 'Promises to Pay', Page: PromisesPage, path: '/promises', icon: Handshake },
    { label: 'Communication', title: 'Outreach', Page: OutreachPage, path: '/communication', icon: MessagesSquare },
  ] },
  { label: 'Management', items: [
    { label: 'Analytics', title: 'Analytics', Page: AnalyticsPage, path: '/analytics', icon: ChartColumn },
    { label: 'Audit Logs', title: 'Compliance and Audit Logs', Page: AuditLogsPage, path: '/audit-logs', icon: ListChecks },
    { label: 'Settings', title: 'Settings', Page: SettingsPage, path: '/settings', icon: Settings },
  ] },
]
