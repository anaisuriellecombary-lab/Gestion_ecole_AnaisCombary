import { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menu = [
    {
        id: 'ressources',
        label: 'Ressources',
        items: [
            { path: '/ecoles', label: 'Ecoles' },
            { path: '/filieres', label: 'Filières' },
            { path: '/cycles', label: 'Cycles' },
            { path: '/specialites', label: 'Spécialités' },
            { path: '/civilites', label: 'Civilités' },
            { path: '/pays', label: 'Pays' },
            { path: '/decisions', label: 'Décisions' },
            { path: '/annees-academiques', label: 'Années académiques' },
            { path: '/parcours', label: 'Parcours' },
        ],
    },
    {
        id: 'etudiants',
        label: 'Gestion étudiants',
        items: [
            { path: '/etudiants/ajouter', label: "Ajouter étudiant" },
            { path: '/etudiants/resultats', label: "Résultats fin d'année" },
            { path: '/etudiants/trombinoscope', label: 'Trombinoscope' },
            { path: '/etudiants/listes', label: 'Liste des étudiants' },
            { path: '/etudiants/certificats', label: "Certificats d'inscription" },
            { path: '/etudiants/inscriptions', label: 'Gestion inscriptions' },
        ],
    },
];

export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const [openSection, setOpenSection] = useState('ressources');
    const { logout } = useAuth();
    const navigate = useNavigate();

    const toggleSection = (id) => {
        setOpenSection(prev => (prev === id ? null : id));
    };

    return (
        <div className="d-flex">
            {/* Sidebar */}
            <aside
                style={{ width: collapsed ? 70 : 260, transition: 'all 0.3s' }}
                className="bg-white border-end vh-100 p-3"
            >
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    {!collapsed && <h6 className="fw-bold m-0">Gestion écoles</h6>}
                    <button
                        className="btn btn-sm btn-light border"
                        onClick={() => setCollapsed(p => !p)}
                    >
                        {collapsed ? '→' : '←'}
                    </button>
                </div>

                {/* Nav */}
                <nav className="flex-grow-1">
                    {menu.map(section => (
                        <div key={section.id} className="mb-3">
                            <div
                                onClick={() => toggleSection(section.id)}
                                className="text-muted small fw-semibold px-2 mb-2"
                                style={{ cursor: 'pointer' }}
                            >
                                {!collapsed && section.label}
                            </div>

                            {!collapsed && openSection === section.id && (
                                <div className="d-flex flex-column gap-1">
                                    {section.items.map(item => (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            className={({ isActive }) =>
                                                `px-3 py-2 rounded text-decoration-none ${isActive ? 'bg-dark text-white' : 'text-dark'
                                                }`
                                            }
                                        >
                                            {item.label}
                                        </NavLink>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </nav>

                {/* Logout */}
                {!collapsed && (
                    <button
                        onClick={() => {
                            logout();
                            navigate('/login');
                        }}
                        className="btn btn-light border mt-auto text-danger"
                    >
                        Se déconnecter
                    </button>
                )}
            </aside>

            {/* Contenu */}
            <div className="flex-grow-1 p-3">
                <Outlet />
            </div>
        </div>
    );
}