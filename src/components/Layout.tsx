import { NavLink, Outlet } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/kalorien', label: 'Kalorien', icon: '🍽️' },
  { to: '/rezepte', label: 'Rezepte', icon: '📖' },
  { to: '/training', label: 'Training', icon: '💪' },
  { to: '/uebungen', label: 'Übungen', icon: '🏋️' },
  { to: '/plaene', label: 'Trainingspläne', icon: '📋' },
  { to: '/fortschritt', label: 'Fortschritt', icon: '📈' },
  { to: '/profil', label: 'Profil', icon: '⚙️' },
]

function navLinkClass(isActive: boolean) {
  return [
    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-emerald-600 text-white'
      : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800',
  ].join(' ')
}

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b border-slate-200 bg-white md:w-60 md:shrink-0 md:border-b-0 md:border-r dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 px-4 py-4">
          <span className="text-2xl">🥗</span>
          <span className="text-lg font-bold tracking-tight">FitTrack</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-3 md:flex-col md:overflow-visible md:px-2 md:pb-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => navLinkClass(isActive)}
            >
              <span aria-hidden>{item.icon}</span>
              <span className="whitespace-nowrap">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
