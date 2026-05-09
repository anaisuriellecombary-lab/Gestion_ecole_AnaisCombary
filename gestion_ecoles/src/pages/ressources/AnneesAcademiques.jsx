import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Formulaire from '../../composants/Formulaire';
import Search from '../../composants/Search';
import {
    getAnneeacademique, createAnneeacademique,
    updateAnneeacademique, deleteAnneeacademique
} from './AnneesServices';

const COLONNES = [
    { name: 'libelle', label: 'Libellé', placeholder: 'Ex: 2024-2025' },
    { name: 'date_debut', label: 'Date début', type: 'date' },
    { name: 'date_fin', label: 'Date fin', type: 'date' },
];

const formatDate = (val) => val ? val.split('T')[0] : '';

const formVide = () => ({
    libelle: '',
    date_debut: '',
    date_fin: '',
    est_active: false,
});

export default function AnneeAcademiques() {
    const [annees, setAnnees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(formVide());
    const [searchterm, setSearchterm] = useState('');
    const [editItem, setEditItem] = useState(null);

    useEffect(() => {
        getAnneeacademique()
            .then(res => { setAnnees(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur de chargement.'); setLoading(false); });
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleEdit = (item) => {
        setErreur(null);
        setEditItem(item);
        setForm({
            libelle: item.libelle || '',
            date_debut: formatDate(item.date_debut),
            date_fin: formatDate(item.date_fin),
            est_active: item.est_active || false,
        });
        setShowForm(true);
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Supprimer l'année "${item.libelle}" ?`)) return;
        setErreur(null);
        try {
            await deleteAnneeacademique(item.id);
            setAnnees(prev => prev.filter(a => a.id !== item.id));
        } catch {
            setErreur('Erreur lors de la suppression.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setErreur(null);
        try {
            if (editItem) {
                const res = await updateAnneeacademique(editItem.id, form);
                setAnnees(prev => prev.map(a =>
                    a.id === editItem.id ? res.data : a
                ));
            } else {
                const res = await createAnneeacademique(form);
                setAnnees(prev => [res.data, ...prev]);
            }
            setForm(formVide());
            setEditItem(null);
            setShowForm(false);
        } catch {
            setErreur("Erreur lors de l'enregistrement.");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setForm(formVide());
        setEditItem(null);
        setShowForm(false);
        setErreur(null);
    };

    const chaine = searchterm.toLowerCase();
    const anneesFiltres = annees.filter(a =>
        (a.libelle || '').toLowerCase().includes(chaine)
    );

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
                        + Ajouter une année
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre={editItem ? "Modifier l'année académique" : "Ajouter une année académique"}
                    editMode={!!editItem}
                    colonnes={COLONNES}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    loading={saving}
                    extraFields={
                        <div className="col-12">
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    name="est_active"
                                    id="est_active"
                                    checked={form.est_active}
                                    onChange={handleChange}
                                />
                                <label className="form-check-label" htmlFor="est_active">
                                    Année académique active
                                </label>
                            </div>
                        </div>
                    }
                />
            )}

            <Search
                searchterm={searchterm}
                handleChange={e => setSearchterm(e.target.value)}
                placeholder="Rechercher une année..."
            />

            <p className="text-muted small mb-2">
                {anneesFiltres.length} année{anneesFiltres.length > 1 ? 's' : ''}
            </p>

            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <Tables
                    title="Liste des années académiques"
                    data={anneesFiltres}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
}