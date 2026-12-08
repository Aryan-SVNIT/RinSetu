import { useId, type ReactNode } from 'react'

type Tab = { id: string; label: string; content: ReactNode }
type TabsProps = { label: string; tabs: Tab[]; selected: string; onChange: (id: string) => void }

export function Tabs({ label, tabs, selected, onChange }: TabsProps) {
  const prefix = useId()
  return (
    <div>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 border-b border-line">
        {tabs.map((tab, index) => (
          <button key={tab.id} type="button" role="tab" id={prefix + '-tab-' + tab.id}
            aria-controls={prefix + '-panel-' + tab.id} aria-selected={selected === tab.id}
            tabIndex={selected === tab.id ? 0 : -1}
            className="min-h-11 border-b-2 border-transparent px-3 text-sm focus-visible:outline-2 aria-selected:border-brand aria-selected:font-semibold"
            onClick={() => onChange(tab.id)}
            onKeyDown={event => {
              let next: number
              switch (event.key) {
                case 'ArrowRight': next = (index + 1) % tabs.length; break
                case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break
                case 'Home': next = 0; break
                case 'End': next = tabs.length - 1; break
                default: return
              }
              event.preventDefault()
              onChange(tabs[next].id)
              document.getElementById(prefix + '-tab-' + tabs[next].id)?.focus()
            }}>{tab.label}</button>
        ))}
      </div>
      {tabs.map(tab => (
        <div key={tab.id} role="tabpanel" hidden={selected !== tab.id} tabIndex={0}
          id={prefix + '-panel-' + tab.id} aria-labelledby={prefix + '-tab-' + tab.id} className="pt-4">
          {selected === tab.id && tab.content}
        </div>
      ))}
    </div>
  )
}
