import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Calories from './pages/Calories'
import Recipes from './pages/Recipes'
import RecipeDetail from './pages/RecipeDetail'
import Workouts from './pages/Workouts'
import Exercises from './pages/Exercises'
import Plans from './pages/Plans'
import PlanDetail from './pages/PlanDetail'
import Progress from './pages/Progress'
import Profile from './pages/Profile'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="kalorien" element={<Calories />} />
        <Route path="rezepte" element={<Recipes />} />
        <Route path="rezepte/:id" element={<RecipeDetail />} />
        <Route path="training" element={<Workouts />} />
        <Route path="uebungen" element={<Exercises />} />
        <Route path="plaene" element={<Plans />} />
        <Route path="plaene/:id" element={<PlanDetail />} />
        <Route path="fortschritt" element={<Progress />} />
        <Route path="profil" element={<Profile />} />
      </Route>
    </Routes>
  )
}

export default App
