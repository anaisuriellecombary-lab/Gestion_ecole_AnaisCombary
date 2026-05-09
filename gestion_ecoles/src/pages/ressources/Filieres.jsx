import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Formulaire from '../../composants/Formulaire';
import Search from '../../composants/Search';
import { getFilieres, createFiliere, updateFiliere, deleteFiliere } from './FiliereServices';

const COLONNES = [
    { name: 'libelle', label: 'Libellé', placeholder: 'Ex: Informatique de gestion' },
    { name: 'code', label: 'Code', placeholder: 'Code de la filière' },
    { name: 'description', label: 'Description', placeholder: 'Description de la filière' },
];

const formVide = () => Object.fromEntries(COLONNES.map(c => [c.name, '']));

const Filieres = () => {
    const [filieres, setFilieres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');
    const [form, setForm] = useState(formVide());
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editItem, setEditItem] = useState(null);

    useEffect(() => {
        getFilieres()
            .then(res => { setFilieres(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur lors du chargement.'); setLoading(false); });
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleEdit = (item) => {
        setErreur(null);
        setEditItem(item);
        setForm(Object.fromEntries(COLONNES.map(c => [c.name, item[c.name] || ''])));
        setShowForm(true);
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Supprimer "${item.libelle}" ?`)) return;
        setErreur(null);
        try {
            await deleteFiliere(item.id);
            setFilieres(prev => prev.filter(f => f.id !== item.id));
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
                await updateFiliere(editItem.id, form);
                setFilieres(prev => prev.map(f =>
                    f.id === editItem.id ? { ...f, ...form } : f
                ));
            } else {
                const res = await createFiliere(form);
                setFilieres(prev => [res.data, ...prev]);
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
    const filieresFiltres = filieres.filter(f =>
        COLONNES.some(col => (f[col.name] || '').toLowerCase().includes(chaine))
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
                        + Ajouter une filière
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre={editItem ? 'Modifier la filière' : 'Ajouter une filière'}
                    editMode={!!editItem}
                    colonnes={COLONNES}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    loading={saving}
                />
            )}

            <Search
                searchterm={searchterm}
                handleChange={e => setSearchterm(e.target.value)}
                placeholder="Rechercher une filière..."
            />

            <p className="text-muted small mb-2">
                {filieresFiltres.length} filière{filieresFiltres.length > 1 ? 's' : ''}
            </p>

            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <Tables
                    title="Liste des filières"
                    data={filieresFiltres}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
};

export default Filieres;