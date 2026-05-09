import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Formulaire from '../../composants/Formulaire';
import Search from '../../composants/Search';
import SelectField from '../../composants/SelectField';
import { getSpecialites, createSpecialite, updateSpecialite, deleteSpecialite } from './SpecialiteServices';


const COLONNES = [
    { name: 'libelle', label: 'Libellé', placeholder: 'Ex: Informatique' },
    { name: 'description', label: 'Description', placeholder: 'Description de la spécialité' },
];

const formVide = () => ({
    libelle: '',
    description: '',
    filieres_id: '',
});

const Specialites = () => {
    const [specialites, setSpecialites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');
    const [form, setForm] = useState(formVide());
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editItem, setEditItem] = useState(null);

    useEffect(() => {
        getSpecialites()
            .then(res => { setSpecialites(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur lors du chargement.'); setLoading(false); });
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleEdit = (item) => {
        setErreur(null);
        setEditItem(item);
        setForm({
            libelle: item.libelle || '',
            description: item.description || '',
            filieres_id: item.filieres_id || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Supprimer la spécialité "${item.libelle}" ?`)) return;
        setErreur(null);
        try {
            await deleteSpecialite(item.id);
            setSpecialites(prev => prev.filter(s => s.id !== item.id));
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
                await updateSpecialite(editItem.id, form);
                setSpecialites(prev => prev.map(s =>
                    s.id === editItem.id ? { ...s, ...form } : s
                ));
            } else {
                const res = await createSpecialite(form);
                setSpecialites(prev => [res.data, ...prev]);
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
    const specialitesFiltrees = specialites.filter(s =>
        (s.libelle || '').toLowerCase().includes(chaine) ||
        (s.description || '').toLowerCase().includes(chaine) ||
        (s.filiere || '').toLowerCase().includes(chaine)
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
                        + Ajouter une spécialité
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre={editItem ? 'Modifier la spécialité' : 'Ajouter une spécialité'}
                    editMode={!!editItem}
                    colonnes={COLONNES}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    loading={saving}
                    extraFields={
                        <div className="col-md-6">
                            <SelectField
                                label="Filière"
                                name="filieres_id"
                                apiUrl="/api/filieres"
                                labelKey="libelle"
                                value={form.filieres_id}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    }
                />
            )}

            <Search
                searchterm={searchterm}
                handleChange={e => setSearchterm(e.target.value)}
                placeholder="Rechercher une spécialité..."
            />

            <p className="text-muted small mb-2">
                {specialitesFiltrees.length} spécialité{specialitesFiltrees.length > 1 ? 's' : ''}
            </p>

            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <Tables
                    title="Liste des spécialités"
                    data={specialitesFiltrees}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
};

export default Specialites;