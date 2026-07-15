import { Link, useNavigate, useParams } from 'react-router-dom'
import Card from '../components/Card'
import { usePlanStore } from '../store/planStore'

export default function PlanDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const plan = usePlanStore((s) => s.plans.find((p) => p.id === id))
  const removePlan = usePlanStore((s) => s.removePlan)
  const activePlanId = usePlanStore((s) => s.activePlanId)
  const setActivePlan = usePlanStore((s) => s.setActivePlan)

  if (!plan) {
    return (
      <div>
        <p>Plan nicht gefunden.</p>
        <Link to="/plaene" className="text-emerald-600 hover:underline dark:text-emerald-400">
          Zurück zu den Plänen
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/plaene" className="text-sm text-emerald-600 hover:underline dark:text-emerald-400">
          ← Zurück zu den Plänen
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{plan.name}</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">{plan.description}</p>
        <button
          type="button"
          onClick={() => setActivePlan(activePlanId === plan.id ? null : plan.id)}
          className={`mt-3 rounded-full px-3 py-1 text-xs font-medium ${
            activePlanId === plan.id
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {activePlanId === plan.id ? '✓ Aktiver Plan' : 'Als aktiv markieren'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {plan.days.map((day) => (
          <Card key={day.id}>
            <h2 className="mb-2 font-semibold">{day.name}</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400">
                  <th className="pb-1 font-normal">Übung</th>
                  <th className="pb-1 font-normal">Sätze</th>
                  <th className="pb-1 font-normal">Wdh.</th>
                </tr>
              </thead>
              <tbody>
                {day.exercises.map((ex) => (
                  <tr key={ex.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-1.5">
                      {ex.name}
                      {ex.notes && (
                        <span className="block text-xs text-slate-400">{ex.notes}</span>
                      )}
                    </td>
                    <td className="py-1.5 align-top">{ex.sets}</td>
                    <td className="py-1.5 align-top">{ex.reps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}
      </div>

      {plan.custom && (
        <button
          type="button"
          onClick={() => {
            removePlan(plan.id)
            navigate('/plaene')
          }}
          className="self-start text-sm text-rose-500 hover:underline"
        >
          Plan löschen
        </button>
      )}
    </div>
  )
}
