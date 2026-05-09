import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Formulaire from '../../composants/Formulaire';
import Search from '../../composants/Search';
import { getPays, createPays, updatePays, deletePays } from './PaysServices';

const COLONNES = [
    { name: 'libelle', label: 'Nom du pays', placeholder: 'Ex: Burkina Faso' },
    { name: 'code', label: 'Code', placeholder: 'Ex: BF' },
    { name: 'nationalite', label: 'Nationalité', placeholder: 'Ex: Burkinabè' },
];

const formVide = () => Object.fromEntries(COLONNES.map(c => [c.name, '']));

const Pays = () => {
    const [pays, setPays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');
    const [form, setForm] = useState(formVide());
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editItem, setEditItem] = useState(null);

    useEffect(() => {
        getPays()
            .then(res => { setPays(res.data); setLoading(false); })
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
            await deletePays(item.id);
            setPays(prev => prev.filter(p => p.id !== item.id));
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
                await updatePays(editItem.id, form);
                setPays(prev => prev.map(p =>
                    p.id === editItem.id ? { ...p, ...form } : p
                ));
            } else {
                const res = await createPays(form);
                setPays(prev => [res.data, ...prev]);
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
    const paysFiltres = pays.filter(p =>
        COLONNES.some(col => (p[col.name] || '').toLowerCase().includes(chaine))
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
                        + Ajouter un pays
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre={editItem ? 'Modifier le pays' : 'Ajouter un pays'}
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
                placeholder="Rechercher un pays..."
            />

            <p className="text-muted small mb-2">
                {paysFiltres.length} pays
            </p>

            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <Tables
                    title="Liste des pays"
                    data={paysFiltres}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
};

export default Pays;