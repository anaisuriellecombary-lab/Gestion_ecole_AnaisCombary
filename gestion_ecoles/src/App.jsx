import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';

// Ressources
import Ecoles from './pages/ressources/Ecoles';
import Filieres from './pages/ressources/Filieres';
import Cycles from './pages/ressources/Cycles';
import Specialites from './pages/ressources/Specialites';
import Civilites from './pages/ressources/Civilites';
import Pays from './pages/ressources/Pays';
import Decisions from './pages/ressources/Decisions';
import AnneesAcademiques from './pages/ressources/AnneesAcademiques';
import Parcours from './pages/ressources/Parcours';

// Étudiants
import AjouterEtudiants from './pages/etudiants/AjouterEtudiants';
import Resultats from './pages/etudiants/Resultats';
import Trombinoscope from './pages/etudiants/Trombinoscope';
import ListesEtudiants from './pages/etudiants/ListesEtudiants';
import Certificats from './pages/etudiants/Certificats';
import GestionInscriptions from './pages/etudiants/GestionInscriptions';
import Sidebar from './components/Sidebar';


export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Sidebar />}>

              {/* ✅ Redirection automatique vers /dashboard */}
              <Route index element={<Navigate to="/dashboard" replace />} />

              <Route path="dashboard" element={<Dashboard />} />

              {/* Ressources */}
              <Route path="ecoles" element={<Ecoles />} />
              <Route path="filieres" element={<Filieres />} />
              <Route path="cycles" element={<Cycles />} />
              <Route path="specialites" element={<Specialites />} />
              <Route path="civilites" element={<Civilites />} />
              <Route path="pays" element={<Pays />} />
              <Route path="decisions" element={<Decisions />} />
              <Route path="annees-academiques" element={<AnneesAcademiques />} />
              <Route path="parcours" element={<Parcours />} />

              {/* Étudiants */}
              <Route path="etudiants/ajouter" element={<AjouterEtudiants />} />
              <Route path="etudiants/resultats" element={<Resultats />} />
              <Route path="etudiants/trombinoscope" element={<Trombinoscope />} />
              <Route path="etudiants/listes" element={<ListesEtudiants />} />
              <Route path="etudiants/certificats" element={<Certificats />} />
              <Route path="etudiants/inscriptions" element={<GestionInscriptions />} />

            </Route>
          </Route>


          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}