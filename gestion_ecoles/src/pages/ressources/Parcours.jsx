import { useState, useEffect } from 'react';
import axios from 'axios';
import Tables from '../../composants/Tables';
import Search from '../../composants/Search';
import Formulaire from '../../composants/Formulaire';
import SelectField from '../../composants/SelectField';

const COLONNES = [
    { name: 'libelle', label: 'Libellé', placeholder: 'Ex: Génie Civil L1' },
];

const formVide = () => ({
    libelle: '',
    specialites_id: '',
    niveaux_id: '',
    cycles_id: '',
});

export default function Parcours() {
    const [parcours, setParcours] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(formVide());
    const [searchterm, setSearchterm] = useState('');
    const [editItem, setEditItem] = useState(null);

    const charger = () => {
        setLoading(true);
        axios.get('/api/parcours')
            .then(res => { setParcours(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur de chargement.'); setLoading(false); });
    };

    useEffect(() => { charger(); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleEdit = (item) => {
        setErreur(null);
        setEditItem(item);
        setForm({
            libelle: item.libelle || '',
            specialites_id: item.specialites_id || '',
            niveaux_id: item.niveaux_id || '',
            cycles_id: item.cycles_id || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Supprimer le parcours "${item.libelle}" ?`)) return;
        setErreur(null);
        try {
            await axios.delete(`/api/parcours/${item.id}`);
            setParcours(prev => prev.filter(p => p.id !== item.id));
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
                await axios.put(`/api/parcours/${editItem.id}`, form);
                charger();
            } else {
                const res = await axios.post('/api/parcours', form);
                setParcours(prev => [res.data, ...prev]);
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

    const q = searchterm.toLowerCase().trim();
    const filtres = parcours.filter(p =>
        (p.libelle || '').toLowerCase().includes(q) ||
        (p.specialite || '').toLowerCase().includes(q) ||
        (p.cycle || '').toLowerCase().includes(q)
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
                        + Ajouter un parcours
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre={editItem ? 'Modifier le parcours' : 'Ajouter un parcours'}
                    editMode={!!editItem}
                    colonnes={COLONNES}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    loading={saving}
                    extraFields={
                        <>
                            <div className="col-md-6">
                                <SelectField
                                    label="Spécialité"
                                    name="specialites_id"
                                    apiUrl="/api/specialites"
                                    labelKey="libelle"
                                    value={form.specialites_id}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-md-6">
                                <SelectField
                                    label="Cycle"
                                    name="cycles_id"
                                    apiUrl="/api/cycles"
                                    labelKey="libelle"
                                    value={form.cycles_id}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="col-md-6">
                                <SelectField
                                    label="Niveau"
                                    name="niveaux_id"
                                    apiUrl="/api/niveaux"
                                    labelKey="libelle"
                                    value={form.niveaux_id}
                                    onChange={handleChange}
                                />
                            </div>
                        </>
                    }
                />
            )}

            <Search
                searchterm={searchterm}
                handleChange={e => setSearchterm(e.target.value)}
                placeholder="Rechercher un parcours..."
            />

            <p className="text-muted small mb-2">{filtres.length} parcours</p>

            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <Tables
                    title="Liste des parcours"
                    data={filtres}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
}