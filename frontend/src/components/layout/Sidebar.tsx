import { Layers, X } from 'lucide-react'
import { NavLink } from 'react-router'
import { version } from '../../../package.json'
import { navigation } from '../../config/navigation'

type SidebarProps = {
  collapsed?: boolean
  onClose?: () => void
}

export function Sidebar({ collapsed = false, onClose }: SidebarProps) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-brand text-surface">
      <div className="flex min-h-20 items-center justify-between gap-2 border-b border-surface/15 px-4">
        <div className="flex items-center gap-3" aria-label="RinSetu (ऋणसेतु)">
          <span className="rounded-control bg-accent p-2 text-brand"><Layers aria-hidden="true" size={22} /></span>
          {!collapsed && <span className="leading-tight"><strong className="block font-heading text-xl">rinsetu</strong><span lang="hi" className="text-sm text-line">ऋणसेतु</span></span>}
        </div>
        {onClose && <button type="button" aria-label="Close navigation" onClick={onClose} className="grid size-11 place-items-center rounded-control hover:bg-brand-secondary focus-visible:outline-2"><X aria-hidden="true" /></button>}
      </div>
      <nav aria-label="Application navigation" className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {navigation.map(group => (
          <section key={group.label} aria-label={group.label}>
            <h2 className={collapsed ? 'sr-only' : 'mb-2 px-3 text-xs font-semibold tracking-wider text-line uppercase'}>{group.label}</h2>
            <ul className="space-y-1">
              {group.items.map(item => {
                const Icon = item.icon
                return (
                  <li key={item.path}>
                    <NavLink to={item.path}
                      title={collapsed ? item.label : undefined}
                      onClick={onClose}
                      className={({ isActive }) => `flex min-h-11 w-full items-center gap-3 rounded-control border-l-4 pr-2 focus-visible:outline-2 focus-visible:outline-offset-1 ${collapsed ? 'justify-center pl-1' : 'pl-2'} ${isActive ? 'border-accent bg-brand-secondary font-semibold text-surface' : 'border-transparent text-line hover:bg-brand-secondary'}`}>
                      <Icon size={19} aria-hidden="true" />
                      <span className={collapsed ? 'sr-only' : 'text-sm'}>{item.label}</span>
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </nav>
      <footer className="border-t border-surface/15 px-4 py-3 text-xs text-line">
        {collapsed ? 'v' : 'Version '}{version}
      </footer>
    </div>
  )
}
