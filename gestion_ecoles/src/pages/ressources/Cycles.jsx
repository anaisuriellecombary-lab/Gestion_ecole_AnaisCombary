import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Formulaire from '../../composants/Formulaire';
import Search from '../../composants/Search';
import { getCycles, createCycle, updateCycle, deleteCycle } from './CycleServices';

const COLONNES = [
    { name: 'libelle', label: 'Libellé', placeholder: 'Ex: Licence' },
    { name: 'duree_annee', label: 'Durée (années)', placeholder: 'Durée du cycle en années' },
];

const formVide = () => Object.fromEntries(COLONNES.map(c => [c.name, '']));

const Cycles = () => {
    const [cycles, setCycles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');
    const [form, setForm] = useState(formVide());
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editItem, setEditItem] = useState(null);

    useEffect(() => {
        getCycles()
            .then(res => { setCycles(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur lors du chargement.'); setLoading(false); });
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };


    const handleEdit = (item) => {
        setEditItem(item);
        setForm({
            libelle: item.libelle || '',
            duree_annee: item.duree_annee || '',
        });
        setShowForm(true);
    };


    const handleDelete = async (item) => {
        if (!window.confirm(`Supprimer "${item.libelle}" ?`)) return;
        try {
            await deleteCycle(item.id);
            setCycles(prev => prev.filter(c => c.id !== item.id));
        } catch {
            setErreur('Erreur lors de la suppression.');
        }
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editItem) {
                await updateCycle(editItem.id, form);
                setCycles(prev => prev.map(c =>
                    c.id === editItem.id ? { ...c, ...form } : c
                ));
            } else {
                const res = await createCycle(form);
                setCycles(prev => [res.data, ...prev]);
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
    };

    const chaine = searchterm.toLowerCase();
    const cyclesFiltres = cycles.filter(c =>
        COLONNES.some(col => (c[col.name] || '').toLowerCase().includes(chaine))
    );

    if (loading) return <p>Chargement...</p>;
    if (erreur) return <p className="text-danger">{erreur}</p>;

    return (
        <div className="container py-4">

            {!showForm && (
                <div className="d-flex justify-content-end mb-3">
                    <button className="btn bg-dark text-white px-4" onClick={() => setShowForm(true)}>
                        + Ajouter un cycle
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre={editItem ? 'Modifier le cycle' : 'Ajouter un cycle'}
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
            />

            <Tables
                title="Liste des cycles"
                data={cyclesFiltres}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />
        </div>
    );
};

export default Cycles;