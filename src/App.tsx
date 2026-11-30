import { Navigate, Route, Routes } from 'react-router-dom'
import { Login } from './pages/Login'
import { Party } from './pages/Party'
import { Mama } from './pages/Mama'
import { BackToPicker, DesignPicker } from './pages/DesignPicker'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Design1Pincelada } from './designs/Design1Pincelada'
import { Design2Panal } from './designs/Design2Panal'
import { Design3Almuerzo } from './designs/Design3Almuerzo'

function App() {
  return (
    <Routes>
      {/* "/" abre directamente la invitación final (diseño 3). */}
      <Route path="/" element={<Design3Almuerzo />} />
      <Route path="/login" element={<Login />} />
      <Route path="/mama" element={<Mama />} />
      <Route path="/disenos" element={<DesignPicker />} />
      <Route path="/disenos/1" element={<><BackToPicker /><Design1Pincelada /></>} />
      <Route path="/disenos/2" element={<><BackToPicker /><Design2Panal /></>} />
      <Route path="/disenos/3" element={<><BackToPicker /><Design3Almuerzo /></>} />
      <Route
        path="/fiesta"
        element={
          <ProtectedRoute>
            <Party />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
