import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Search from '../../composants/Search';
import { getEtudiants, updateEtudiant, deleteEtudiant } from './EtudiantServices';

const ListesEtudiants = () => {
    const [etudiants, setEtudiants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');
    const [editItem, setEditItem] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getEtudiants()
            .then(res => { setEtudiants(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur lors du chargement.'); setLoading(false); });
    }, []);

    const handleSearch = (e) => setSearchterm(e.target.value);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    // ✅ Ouvrir formulaire en mode édition
    const handleEdit = (item) => {
        setEditItem(item);
        setForm({
            nom: item.nom || '',
            prenoms: item.prenoms || '',
            email: item.email || '',
            telephone: item.telephone || '',
            dateNaissance: item.dateNaissance || '',
            civilites_id: item.civilites_id || '',
            pays_id: item.pays_id || '',
        });
        setShowForm(true);
    };

    // ✅ Supprimer avec confirmation
    const handleDelete = async (item) => {
        if (!window.confirm(`Supprimer "${item.nom} ${item.prenoms}" ?`)) return;
        try {
            await deleteEtudiant(item.id);
            setEtudiants(prev => prev.filter(e => e.id !== item.id));
        } catch {
            setErreur('Erreur lors de la suppression.');
        }
    };

    // ✅ Modifier
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateEtudiant(editItem.id, form);
            setEtudiants(prev => prev.map(e =>
                e.id === editItem.id ? { ...e, ...form } : e
            ));
            setEditItem(null);
            setShowForm(false);
        } catch {
            setErreur("Erreur lors de la modification.");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setEditItem(null);
        setShowForm(false);
        setForm({});
    };

    const chaine = searchterm.toLowerCase();
    const etudiantsFiltres = etudiants.filter(e =>
        ['nom', 'prenoms', 'email'].some(key =>
            (e[key] || '').toLowerCase().includes(chaine)
        )
    );

    if (loading) return <p className="text-center text-muted py-4">Chargement...</p>;
    if (erreur) return <p className="text-danger text-center py-4">{erreur}</p>;

    return (
        <div className="container py-4">

            {/* Formulaire de modification */}
            {showForm && editItem && (
                <div className="card shadow-sm border-0 mb-4">
                    <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">Modifier l'étudiant</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={handleCancel} />
                    </div>
                    <div className="card-body">
                        <form className="row g-3" onSubmit={handleSubmit}>
                            <div className="col-md-6">
                                <label className="form-label">Nom</label>
                                <input className="form-control" name="nom"
                                    value={form.nom} onChange={handleChange} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Prénoms</label>
                                <input className="form-control" name="prenoms"
                                    value={form.prenoms} onChange={handleChange} required />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Email</label>
                                <input className="form-control" type="email" name="email"
                                    value={form.email} onChange={handleChange} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Téléphone</label>
                                <input className="form-control" name="telephone"
                                    value={form.telephone} onChange={handleChange} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Date de naissance</label>
                                <input className="form-control" type="date" name="dateNaissance"
                                    value={form.dateNaissance} onChange={handleChange} />
                            </div>
                            <div className="col-12 d-flex justify-content-end gap-2">
                                <button type="button" className="btn btn-outline-secondary px-4"
                                    onClick={handleCancel}>Annuler</button>
                                <button type="submit" className="btn btn-dark px-4" disabled={saving}>
                                    {saving ? 'Enregistrement...' : '💾 Modifier'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <Search searchterm={searchterm} handleChange={handleSearch} />

            <p className="text-muted small mb-2">
                {etudiantsFiltres.length} étudiant{etudiantsFiltres.length > 1 ? 's' : ''}
            </p>

            {erreur && <p className="text-danger">{erreur}</p>}

            <Tables
                title="Liste des étudiants"
                data={etudiantsFiltres}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />
        </div>
    );
};

export default ListesEtudiants;