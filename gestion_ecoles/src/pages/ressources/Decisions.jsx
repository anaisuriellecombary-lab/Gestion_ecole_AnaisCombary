import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Formulaire from '../../composants/Formulaire';
import Search from '../../composants/Search';
import { getDecisions, createDecision, updateDecision, deleteDecision } from './DecisionServices';

const COLONNES = [
    { name: 'libelle', label: 'Décision', placeholder: 'Ex: Admis' },
    { name: 'description', label: 'Description', placeholder: 'Description de la décision' },
];

const formVide = () => Object.fromEntries(COLONNES.map(c => [c.name, '']));

const Decisions = () => {
    const [decisions, setDecisions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');
    const [form, setForm] = useState(formVide());
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editItem, setEditItem] = useState(null);

    useEffect(() => {
        getDecisions()
            .then(res => { setDecisions(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur lors du chargement.'); setLoading(false); });
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleEdit = (item) => {
        setErreur(null);
        setEditItem(item);
        setForm({ libelle: item.libelle || '', description: item.description || '' });
        setShowForm(true);
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Supprimer "${item.libelle}" ?`)) return;
        setErreur(null);
        try {
            await deleteDecision(item.id);
            setDecisions(prev => prev.filter(d => d.id !== item.id));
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
                await updateDecision(editItem.id, form);
                setDecisions(prev => prev.map(d =>
                    d.id === editItem.id ? { ...d, ...form } : d
                ));
            } else {
                const res = await createDecision(form);
                setDecisions(prev => [res.data, ...prev]);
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
    const decisionsFiltres = decisions.filter(d =>
        COLONNES.some(col => (d[col.name] || '').toLowerCase().includes(chaine))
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
                        + Ajouter une décision
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre={editItem ? 'Modifier la décision' : 'Ajouter une décision'}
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
                placeholder="Rechercher une décision..."
            />

            <p className="text-muted small mb-2">
                {decisionsFiltres.length} décision{decisionsFiltres.length > 1 ? 's' : ''}
            </p>

            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <Tables
                    title="Liste des décisions"
                    data={decisionsFiltres}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
};

export default Decisions;