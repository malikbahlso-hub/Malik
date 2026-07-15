import { useState } from 'react'
import Card from '../components/Card'
import { exerciseLibrary } from '../data/exerciseLibrary'

export default function Exercises() {
  const [activeGroup, setActiveGroup] = useState<string>('alle')

  const groups = activeGroup === 'alle' ? exerciseLibrary : exerciseLibrary.filter((g) => g.id === activeGroup)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Übungen</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Beispielübungen nach Muskelgruppe – als Inspiration für deinen eigenen Trainingsplan.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterChip active={activeGroup === 'alle'} onClick={() => setActiveGroup('alle')}>
          Alle
        </FilterChip>
        {exerciseLibrary.map((g) => (
          <FilterChip key={g.id} active={activeGroup === g.id} onClick={() => setActiveGroup(g.id)}>
            {g.icon} {g.name}
          </FilterChip>
        ))}
      </div>

      <div className="flex flex-col gap-6">
        {groups.map((group) => (
          <div key={group.id}>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <span aria-hidden>{group.icon}</span> {group.name}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.exercises.map((ex) => (
                <Card key={ex.name}>
                  <h3 className="font-medium">{ex.name}</h3>
                  <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {ex.equipment}
                  </span>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{ex.description}</p>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-medium ${
        active
          ? 'bg-emerald-600 text-white'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
      }`}
    >
      {children}
    </button>
  )
}
