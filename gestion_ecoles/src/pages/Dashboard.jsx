import { useState, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, BarElement,
  CategoryScale, LinearScale, Tooltip, Legend
} from 'chart.js';
import axios from 'axios';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function StatCard({ icon, label, value }) {
  return (
    <div className="card border-0 bg-light p-3">
      <p className="text-muted small mb-1">{icon} {label}</p>
      <p className="fw-bold mb-0" style={{ fontSize: 22 }}>{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur]   = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    axios.get('/api/dashboard', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => { setStats(res.data); setLoading(false); })
      .catch(() => { setErreur('Erreur de chargement.'); setLoading(false); });
  }, []);

  if (loading) return <p className="text-center text-muted py-5">Chargement...</p>;
  if (erreur)  return <p className="text-danger text-center py-5">{erreur}</p>;

  const doughnutData = {
    labels: stats.decisions.map(d => d.libelle),
    datasets: [{
      data: stats.decisions.map(d => d.total),
      backgroundColor: ['#1D9E75', '#BA7517', '#A32D2D'],
      borderWidth: 0,
    }]
  };

  const barAnneeData = {
    labels: stats.par_annee.map(a => a.libelle),
    datasets: [{
      label: 'Inscriptions',
      data: stats.par_annee.map(a => a.total),
      backgroundColor: '#185FA5',
      borderRadius: 4,
    }]
  };

  const barFiliereData = {
    labels: stats.par_filiere.map(f => f.libelle),
    datasets: [{
      label: 'Étudiants',
      data: stats.par_filiere.map(f => f.total),
      backgroundColor: '#185FA5',
      borderRadius: 4,
    }]
  };

  const optionsBar = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, ticks: { stepSize: 1 } }
    }
  };

  return (
    <div className="container py-4">

      {/* Cartes statistiques */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard icon="👥" label="Étudiants"    value={stats.total_etudiants} />
        </div>
        <div className="col-6 col-md-3">
          <StatCard icon="📄" label="Inscriptions" value={stats.total_inscriptions} />
        </div>
        <div className="col-6 col-md-3">
          <StatCard icon="🛤️" label="Parcours"     value={stats.total_parcours} />
        </div>
        <div className="col-6 col-md-3">
          <StatCard icon="📅" label="Année active" value={stats.annee_active} />
        </div>
      </div>

      {/* Graphiques ligne 1 */}
      <div className="row g-3 mb-4">
        <div className="col-md-5">
          <div className="card border-0 shadow-sm p-3 h-100">
            <p className="fw-bold mb-3" style={{ fontSize: 13 }}>Résultats</p>
            <div style={{ height: 200 }}>
              <Doughnut
                data={doughnutData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { font: { size: 11 } } }
                  }
                }}
              />
            </div>
          </div>
        </div>
        <div className="col-md-7">
          <div className="card border-0 shadow-sm p-3 h-100">
            <p className="fw-bold mb-3" style={{ fontSize: 13 }}>Inscriptions par année</p>
            <div style={{ height: 200 }}>
              <Bar data={barAnneeData} options={optionsBar} />
            </div>
          </div>
        </div>
      </div>

      {/* Graphique filières */}
      <div className="card border-0 shadow-sm p-3">
        <p className="fw-bold mb-3" style={{ fontSize: 13 }}>Étudiants par filière</p>
        <div style={{ height: 220 }}>
          <Bar data={barFiliereData} options={optionsBar} />
        </div>
      </div>

    </div>
  );
}