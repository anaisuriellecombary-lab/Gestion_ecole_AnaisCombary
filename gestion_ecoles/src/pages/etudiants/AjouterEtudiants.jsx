import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Formulaire from '../../composants/Formulaire';
import SelectField from '../../composants/SelectField';
import { createEtudiant } from './EtudiantServices';

const COLONNES = [
    { name: 'nom', label: 'Nom', placeholder: 'Ex: Dupont' },
    { name: 'prenoms', label: 'Prénoms', placeholder: 'Ex: Jean' },
    { name: 'email', label: 'Email', placeholder: 'jean.dupont@example.com', type: 'email', fullWidth: true },
    { name: 'telephone', label: 'Téléphone', placeholder: '+226 XX XX XX XX' },
    { name: 'date_naissance', label: 'Date de naissance', type: 'date' },
];

const formVide = () => ({
    ...Object.fromEntries(COLONNES.map(c => [c.name, ''])),
    civilites_id: '',
    pays_id: '',
});

export default function AjouterEtudiants() {
    const navigate = useNavigate();
    const [form, setForm] = useState(formVide());
    const [saving, setSaving] = useState(false);
    const [erreur, setErreur] = useState(null); //

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setErreur(null);
        try {
            await createEtudiant(form);
            navigate('/etudiants');
        } catch {
            setErreur("Erreur lors de l'enregistrement. Vérifie les champs et réessaie.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="container py-4">
            {erreur && (
                <div className="alert alert-danger alert-dismissible mb-3">
                    {erreur}
                    <button type="button" className="btn-close" onClick={() => setErreur(null)} />
                </div>
            )}

            <Formulaire
                titre="Ajouter un étudiant"
                colonnes={COLONNES}
                form={form}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onCancel={() => navigate('/etudiants')}
                loading={saving}
                extraFields={
                    <>
                        <div className="col-md-6">
                            <SelectField
                                label="Civilité"
                                name="civilites_id"
                                apiUrl="/api/civilites"
                                labelKey="libelle"
                                value={form.civilites_id}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="col-md-6">
                            <SelectField
                                label="Pays"
                                name="pays_id"
                                apiUrl="/api/pays"
                                labelKey="libelle"
                                value={form.pays_id}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </>
                }
            />
        </div>
    );
}