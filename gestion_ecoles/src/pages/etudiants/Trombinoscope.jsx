import { useState, useEffect } from 'react';
import axios from 'axios';
import Search from '../../composants/Search';
import { getCycles } from '../ressources/CycleServices';
import { getInscription } from './IncriptionServices';


const COULEURS = [
    { bg: '#E6F1FB', text: '#0C447C' },
    { bg: '#E1F5EE', text: '#085041' },
    { bg: '#EEEDFE', text: '#3C3489' },
    { bg: '#FAEEDA', text: '#633806' },
    { bg: '#FAECE7', text: '#712B13' },
    { bg: '#EAF3DE', text: '#27500A' },
    { bg: '#FBEAF0', text: '#72243E' },
    { bg: '#FCEBEB', text: '#791F1F' },
];

function getCouleur(id) {
    return COULEURS[id % COULEURS.length];
}

function getInitiales(etudiant = '',) {
    return (etudiant.charAt(0)).toUpperCase();
}

function Carteinscription({ inscription }) {
    const c = getCouleur(inscription.id);
    return (
        <div className="col">
            <div className="card h-100 border text-center p-3">
                {/* Avatar initiales */}
                <div
                    className="rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center fw-500"
                    style={{
                        width: 52,
                        height: 52,
                        background: c.bg,
                        color: c.text,
                        fontSize: 16,
                        fontWeight: 500,
                    }}
                >
                    {getInitiales(inscription.etudiant)}
                </div>
                <div className="fw-semibold small">{inscription.etudiant}</div>
                <div className="text-muted" style={{ fontSize: 12 }}>{inscription.parcours}</div>
            </div>
        </div>
    );
}

export default function Trombinoscope() {
    const [inscriptions, setInscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [searchterm, setSearchterm] = useState('');

    useEffect(() => {
        getInscription()
            .then(res => { setInscriptions(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur de chargement.'); setLoading(false); });
    }, []);



    const handleSearch = (e) => setSearchterm(e.target.value);

    const chaine = searchterm.toLowerCase().trim();
    const filtres = inscriptions.filter(e =>
        (e.etudiant || '').toLowerCase().includes(chaine) ||
        (e.parcours || '').toLowerCase().includes(chaine)
    );

    if (loading) return <p className="text-center text-muted py-4">Chargement...</p>;
    if (erreur) return <p className="text-danger text-center py-4">{erreur}</p>;

    return (
        <div className="container py-4">


            <Search
                searchterm={searchterm}
                handleChange={handleSearch}
                placeholder="Rechercher par nom ou prénom..."
            />

            {/* Compteur */}
            <p className="text-muted small mb-3">
                {filtres.length} étudiant{filtres.length > 1 ? 's' : ''}
            </p>


            {filtres.length === 0 ? (
                <p className="text-center text-muted py-4">Aucun étudiant trouvé.</p>
            ) : (
                <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
                    {filtres.map(e => <Carteinscription key={e.id} inscription={e} />)}
                </div>
            )}

        </div>
    );
}