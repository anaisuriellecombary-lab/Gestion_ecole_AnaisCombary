import React from 'react'
import { useState, useEffect } from 'react';
import Tables from '../../composants/Tables';
import Formulaire from '../../composants/Formulaire';
import Search from '../../composants/Search';
import { getCivilites, createCivilite } from './CiviliteServices';

const COLONNES = [
    { name: 'libelle', label: 'Libellé', placeholder: 'Ex: M. ou Mme' },
    { name: 'abreviation', label: 'Abréviation', placeholder: 'Ex: M. ou Mme' }
];


const Civilites = () => {
    const [civilites, setCivilites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');
    const [form, setForm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getCivilites()
            .then(res => { setCivilites(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur lors du chargement.'); setLoading(false); });
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await createCivilite(form);
            setCivilites(prev => [res.data, ...prev]);
            setForm('');
            setShowForm(false);
        } catch {
            setErreur("Erreur lors de l'ajout.");
        } finally {
            setSaving(false);
        }
    };

    const handleSearch = (e) => {
        setSearchterm(e.target.value);
    };
    const chaine = searchterm.toLowerCase();
    const civilitesFiltrees = civilites.filter(c =>
        COLONNES.some(col => (c[col.name] || '').toLowerCase().includes(chaine))
    );

    if (loading) return <p>Chargement...</p>;
    if (erreur) return <p className="text-danger">{erreur}</p>;



    return (
        <div className="container py-4">

            {!showForm && (
                <div className="d-flex justify-content-end mb-3">
                    <button className="btn bg-dark text-white px-4" onClick={() => setShowForm(true)}>
                        + Ajouter une civilité
                    </button>
                </div>
            )}

            {showForm && (
                <Formulaire
                    titre="Ajouter une civilité"
                    colonnes={COLONNES}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={() => { setForm(''); setShowForm(false); }}
                    loading={saving}
                />
            )}

            <Search
                searchterm={searchterm}
                handleChange={handleSearch}
            />

            <Tables title="Liste des civilites" data={civilitesFiltrees} />
        </div>
    )
}

export default Civilites
