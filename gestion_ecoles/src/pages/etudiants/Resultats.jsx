import { useState, useEffect } from 'react';
import axios from 'axios';
import Search from '../../composants/Search';
import SelectField from '../../composants/SelectField';
import Formulaire from '../../composants/Formulaire';

const COLONNES = [
    { name: 'observation', label: 'Observation', placeholder: 'Remarque éventuelle...', fullWidth: true },
];

const formVide = () => ({
    etudiants_id: '',
    annee_academique_id: '',
    parcours_id: '',
    decisions_id: '',
    observation: '',
});

function DecisionBadge({ decision }) {
    const couleurs = { 'Admis': 'success', 'Refusé': 'danger', 'Ajourné': 'warning' };
    return <span className={`badge bg-${couleurs[decision] || 'secondary'}`}>{decision}</span>;
}

export default function Resultats() {
    const [resultats, setResultats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(formVide());
    const [searchterm, setSearchterm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [anneeFiltre, setAnneeFiltre] = useState('');
    const [parcoursFiltre, setParcoursFiltre] = useState('');
    const [editId, setEditId] = useState(null);
    const [editForm, setEditForm] = useState({});

    const charger = (annee_id = '', parcours_id = '') => {
        setLoading(true);
        const params = new URLSearchParams();
        if (annee_id) params.append('annee_id', annee_id);
        if (parcours_id) params.append('parcours_id', parcours_id);
        axios.get(`/api/resultats?${params.toString()}`)
            .then(res => { setResultats(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur de chargement.'); setLoading(false); });
    };

    useEffect(() => { charger(); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSearch = async (e) => {
        const val = e.target.value;
        setSearchterm(val);
        if (val.length < 2) { setSuggestions([]); return; }
        try {
            const res = await axios.get(`/api/resultats/search?q=${val}`);
            setSuggestions(res.data);
        } catch { setSuggestions([]); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setErreur(null);
        try {
            await axios.post('/api/resultats', form);
            setForm(formVide());
            setShowForm(false);
            charger(anneeFiltre, parcoursFiltre);
        } catch {
            setErreur("Erreur lors de l'ajout.");
        } finally {
            setSaving(false);
        }
    };


    const handleEdit = (row) => {
        setEditId(row.id);
        setEditForm({
            decisions_id: row.decisions_id || '',
            observation: row.observation || '',
        });
    };

    const handleUpdate = async (id) => {
        setErreur(null);
        try {
            await axios.put(`/api/resultats/${id}`, editForm);
            setEditId(null);
            charger(anneeFiltre, parcoursFiltre);
        } catch {
            setErreur('Erreur lors de la modification.');
        }
    };

    const handleDelete = async (row) => {
        if (!window.confirm(`Supprimer le résultat de "${row.etudiant}" ?`)) return;
        setErreur(null);
        try {
            await axios.delete(`/api/resultats/${row.id}`);
            setResultats(prev => prev.filter(r => r.id !== row.id));
        } catch {
            setErreur('Erreur lors de la suppression.');
        }
    };

    const donnees = searchterm.length >= 2 ? suggestions : resultats;

    return (
        <div className="container py-4">

            {erreur && (
                <div className="alert alert-danger alert-dismissible mb-3">
                    {erreur}
                    <button type="button" className="btn-close" onClick={() => setErreur(null)} />
                </div>
            )}

            {!showForm && (
                <div className="d-flex justify-content-end mb-3">
                    <button className="btn btn-dark px-4"
                        onClick={() => { setErreur(null); setShowForm(true); }}>
                        + Ajouter un résultat
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre="Ajouter un résultat"
                    colonnes={COLONNES}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={() => { setForm(formVide()); setShowForm(false); setErreur(null); }}
                    loading={saving}
                    extraFields={
                        <>
                            <div className="col-md-6">
                                <SelectField
                                    label="Étudiant"
                                    name="etudiants_id"
                                    apiUrl="/api/resultats/non-inscrits"
                                    formatLabel={opt => `${opt.nom} ${opt.prenoms}`}
                                    value={form.etudiants_id}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="col-md-6">
                                <SelectField label="Année académique" name="annee_academique_id"
                                    apiUrl="/api/anneeacademiques" labelKey="libelle"
                                    value={form.annee_academique_id} onChange={handleChange} required />
                            </div>
                            <div className="col-md-6">
                                <SelectField label="Parcours" name="parcours_id"
                                    apiUrl="/api/parcours" labelKey="libelle"
                                    value={form.parcours_id} onChange={handleChange} required />
                            </div>
                            <div className="col-md-6">
                                <SelectField label="Décision" name="decisions_id"
                                    apiUrl="/api/decisions" labelKey="libelle"
                                    value={form.decisions_id} onChange={handleChange} required />
                            </div>
                        </>
                    }
                />
            )}

            {/* Filtres */}
            <div className="row g-3 mb-3">
                <div className="col-md-4">
                    <Search searchterm={searchterm} handleChange={handleSearch}
                        placeholder="Rechercher un étudiant..." />
                </div>
                <div className="col-md-4">
                    <SelectField label="" name="annee_filtre"
                        apiUrl="/api/anneeacademiques" labelKey="libelle"
                        value={anneeFiltre}
                        onChange={e => { setAnneeFiltre(e.target.value); charger(e.target.value, parcoursFiltre); }} />
                </div>
                <div className="col-md-4">
                    <SelectField label="" name="parcours_filtre"
                        apiUrl="/api/parcours" labelKey="libelle"
                        value={parcoursFiltre}
                        onChange={e => { setParcoursFiltre(e.target.value); charger(anneeFiltre, e.target.value); }} />
                </div>
            </div>

            <p className="text-muted small mb-2">
                {donnees.length} résultat{donnees.length > 1 ? 's' : ''}
            </p>

            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <div className="card shadow-sm border-0">
                    <div className="card-header bg-white fw-bold">Liste des résultats</div>
                    <div className="card-body p-0">
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Étudiant</th>
                                        <th>Année</th>
                                        <th>Parcours</th>
                                        <th>Décision</th>
                                        <th>Observation</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {donnees.map(row => (
                                        <tr key={row.id}>
                                            <td>{row.etudiant}</td>
                                            <td>{row.annee_academique}</td>
                                            <td>{row.parcours}</td>
                                            <td><DecisionBadge decision={row.decision} /></td>
                                            <td>
                                                {editId === row.id ? (
                                                    <input
                                                        className="form-control form-control-sm"
                                                        value={editForm.observation}
                                                        onChange={e => setEditForm(p => ({ ...p, observation: e.target.value }))}
                                                    />
                                                ) : (row.observation || '—')}
                                            </td>
                                            <td>
                                                {editId === row.id ? (
                                                    <div className="d-flex gap-1">
                                                        <select
                                                            className="form-select form-select-sm"
                                                            style={{ width: 'auto' }}
                                                            value={editForm.decisions_id}
                                                            onChange={e => setEditForm(p => ({ ...p, decisions_id: e.target.value }))}
                                                        >
                                                            <option value="">-- Décision --</option>
                                                        </select>
                                                        <button className="btn btn-sm btn-success"
                                                            onClick={() => handleUpdate(row.id)}>✓</button>
                                                        <button className="btn btn-sm btn-secondary"
                                                            onClick={() => setEditId(null)}>✕</button>
                                                    </div>
                                                ) : (
                                                    <div className="d-flex gap-1">
                                                        <button className="btn btn-sm btn-outline-dark"
                                                            onClick={() => handleEdit(row)}>Modifier</button>
                                                        <button className="btn btn-sm btn-outline-danger"
                                                            onClick={() => handleDelete(row)}>Supprimer</button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {donnees.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="text-center text-muted py-4">
                                                Aucun résultat trouvé
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}