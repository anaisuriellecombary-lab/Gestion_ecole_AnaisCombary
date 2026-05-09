import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Search from '../../composants/Search';
import SelectField from '../../composants/SelectField';
import Formulaire from '../../composants/Formulaire';
import {
    getInscription,
    createInscription,
    updateInscription,
    deleteInscription
} from './IncriptionServices';

const COLONNES = [
    { name: 'dateInscription', label: "Date d'inscription", type: 'date', fullWidth: true },
];

const formVide = () => ({
    etudiant_id: '',
    parcours_id: '',
    annee_academique_id: '',
    decisions_id: '',
    dateInscription: '',
});

export default function GestionInscriptions() {
    const [inscriptions, setInscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(formVide());
    const [searchterm, setSearchterm] = useState('');
    const [editItem, setEditItem] = useState(null);


    const chargerInscriptions = () => {
        setLoading(true);
        getInscription()
            .then(res => { setInscriptions(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur lors du chargement.'); setLoading(false); });
    };

    useEffect(() => { chargerInscriptions(); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const formatDate = (val) => {
        if (!val) return '';
        return val.split('T')[0];
    };

    const handleEdit = (item) => {
        setErreur(null);
        setEditItem(item);
        setForm({
            etudiants_id: item.etudiants_id || '',
            parcours_id: item.parcours_id || '',
            annee_academique_id: item.annee_academique_id || '',
            decisions_id: item.decisions_id || '',
            dateInscription: formatDate(item.dateInscription),
        });
        setShowForm(true);
    };

    const handleDelete = async (item) => {
        if (!window.confirm(`Supprimer l'inscription de "${item.etudiant}" ?`)) return;
        setErreur(null);
        try {
            await deleteInscription(item.id);
            setInscriptions(prev => prev.filter(e => e.id !== item.id));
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
                await updateInscription(editItem.id, form);
                chargerInscriptions();
            } else {
                const res = await createInscription(form);
                setInscriptions(prev => [res.data, ...prev]);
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
    const filtrees = inscriptions.filter(e =>
        ['etudiant', 'parcours', 'decision', 'annee_academique'].some(key =>
            (e[key] || '').toLowerCase().includes(chaine)
        )
    );

    return (
        <div className="container py-4">
            {/* En-tête avec bouton */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold mb-0">Gestion des inscriptions</h5>
                {!showForm && (
                    <button
                        className="btn btn-dark px-4"
                        onClick={() => { setErreur(null); setShowForm(true); }}
                    >
                        + Nouvelle inscription
                    </button>
                )}
            </div>

            {/* Message d'erreur */}
            {erreur && (
                <div className="alert alert-danger alert-dismissible mb-3">
                    {erreur}
                    <button type="button" className="btn-close" onClick={() => setErreur(null)} />
                </div>
            )}

            {/* Formulaire */}
            {showForm && (
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white fw-bold">
                        {editItem ? "Modifier l'inscription" : "Nouvelle inscription"}
                    </div>
                    <div className="card-body">
                        <Formulaire
                            titre={editItem ? "Modifier l'inscription" : "Nouvelle inscription"}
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
                                            label="Étudiant"
                                            name="etudiants_id"
                                            apiUrl="/api/etudiants/non-inscrits"
                                            formatLabel={opt => `${opt.nom} ${opt.prenoms}`}
                                            value={form.etudiants_id}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <SelectField
                                            label="Parcours"
                                            name="parcours_id"
                                            apiUrl="/api/parcours"
                                            labelKey="libelle"
                                            value={form.parcours_id}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <SelectField
                                            label="Année académique"
                                            name="annee_academique_id"
                                            apiUrl="/api/anneeacademiques"
                                            labelKey="libelle"
                                            value={form.annee_academique_id}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <SelectField
                                            label="Décision"
                                            name="decisions_id"
                                            apiUrl="/api/decisions"
                                            labelKey="libelle"
                                            value={form.decisions_id}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </>
                            }
                        />
                    </div>
                </div>
            )}

            {/* Barre de recherche */}
            <div className="row g-3 mb-3">
                <div className="col-md-6">
                    <Search
                        searchterm={searchterm}
                        handleChange={e => setSearchterm(e.target.value)}
                        placeholder="Rechercher un étudiant..."
                    />
                </div>
            </div>

            {/* Compteur */}
            <p className="text-muted small mb-2">
                {filtrees.length} inscription{filtrees.length > 1 ? 's' : ''}
            </p>

            {/* Tableau */}
            {loading ? (
                <p className="text-muted text-center py-4">Chargement...</p>
            ) : (
                <Tables
                    title="Liste des inscriptions"
                    data={filtrees}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
}