import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Formulaire from '../../composants/Formulaire';
import Search from '../../composants/Search';
import { getEcoles, createEcole, updateEcole, deleteEcole } from './EcoleServices';

const COLONNES = [
    { name: 'libelle', label: "Nom de l'école", placeholder: 'Ex: Université 2iE' },
    { name: 'code', label: 'Code', placeholder: "Code de l'école" },
    { name: 'telephone', label: 'Téléphone', placeholder: '+226 XX XX XX XX' },
    { name: 'adresse', label: 'Adresse', placeholder: 'Adresse complète' },
    { name: 'email', label: 'Email', placeholder: 'contact@ecole.com', type: 'email' },
];

const formVide = () => Object.fromEntries(COLONNES.map(c => [c.name, '']));

export default function Ecoles() {
    const [ecoles, setEcoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');
    const [form, setForm] = useState(formVide());
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editItem, setEditItem] = useState(null);

    useEffect(() => {
        getEcoles()
            .then(res => { setEcoles(res.data); setLoading(false); })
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
            await deleteEcole(item.id);
            setEcoles(prev => prev.filter(e => e.id !== item.id));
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
                await updateEcole(editItem.id, form);
                setEcoles(prev => prev.map(e =>
                    e.id === editItem.id ? { ...e, ...form } : e
                ));
            } else {
                const res = await createEcole(form);
                setEcoles(prev => [res.data, ...prev]);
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
    const ecolesFiltres = ecoles.filter(e =>
        COLONNES.some(col => (e[col.name] || '').toLowerCase().includes(chaine))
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
                        + Ajouter une école
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre={editItem ? "Modifier l'école" : "Ajouter une école"}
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
                placeholder="Rechercher une école..."
            />

            <p className="text-muted small mb-2">
                {ecolesFiltres.length} école{ecolesFiltres.length > 1 ? 's' : ''}
            </p>

            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <Tables
                    title="Liste des écoles"
                    data={ecolesFiltres}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
}