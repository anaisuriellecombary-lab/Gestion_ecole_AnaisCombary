import { useState, useRef } from 'react';
import axios from 'axios';
import Search from '../../composants/Search';

export default function Certificats() {
    const [searchterm, setSearchterm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [etudiant, setEtudiant] = useState(null);
    const [certificat, setCertificat] = useState(null);
    const [loading, setLoading] = useState(false);
    const [erreur, setErreur] = useState(null);
    const certRef = useRef();



    const handleSearch = async (e) => {
        const val = e.target.value;
        setSearchterm(val);
        setCertificat(null);
        setEtudiant(null);
        if (val.length < 2) { setSuggestions([]); return; }
        try {
            const res = await axios.get(`/api/certificats/search?q=${val}`);
            setSuggestions(res.data);
        } catch {
            setSuggestions([]);
        }
    };


    const handleSelect = async (e) => {
        setSearchterm(`${e.nom} ${e.prenoms}`);
        setSuggestions([]);
        setEtudiant(e);
        setLoading(true);
        setErreur(null);
        try {
            const res = await axios.get(`/api/certificats/${e.id}`);
            setCertificat(res.data);
        } catch {
            setErreur("Aucune inscription trouvée pour cet étudiant.");
        } finally {
            setLoading(false);
        }
    };

    // Téléchargement PDF
    const handlePrint = () => {
        const contenu = certRef.current.innerHTML;
        const fenetre = window.open('', '_blank');
        fenetre.document.write(`
      <html>
        <head>
          <title>Certificat de scolarité</title>
          <style>
            body { font-family: 'Times New Roman', serif; padding: 60px; color: #000; }
            .cert { max-width: 700px; margin: auto; }
            .cert-header { text-align: center; margin-bottom: 40px; }
            .cert-logo { font-size: 22px; font-weight: bold; letter-spacing: 2px; }
            .cert-sous { font-size: 13px; color: #555; margin-top: 4px; }
            .cert-titre { text-align: center; font-size: 20px; font-weight: bold;
                          text-transform: uppercase; letter-spacing: 3px;
                          border-bottom: 2px solid #000; padding-bottom: 10px;
                          margin: 30px 0; }
            .cert-corps { font-size: 15px; line-height: 2.2; text-align: justify; }
            .cert-corps strong { color: #000; }
            .cert-footer { margin-top: 60px; display: flex; justify-content: space-between; }
            .cert-footer div { text-align: center; font-size: 13px; }
            .cert-num { text-align: center; font-size: 11px; color: #888; margin-top: 40px; }
          </style>
        </head>
        <body>${contenu}</body>
      </html>
    `);
        fenetre.document.close();
        fenetre.focus();
        setTimeout(() => { fenetre.print(); fenetre.close(); }, 500);
    };

    const today = new Date().toLocaleDateString('fr-FR', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    const numero = certificat
        ? `CERT-2iE-${Date.now().toString().slice(-6)}`
        : '';

    return (
        <div className="container py-4">
            <h5 className="fw-bold mb-4">Certificat de scolarité</h5>

            {/* Recherche étudiant */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-dark text-white">
                    Taper le nom de l'étudiant pour trouver son certificat
                </div>
                <div className="card-body">
                    <Search
                        searchterm={searchterm}
                        handleChange={handleSearch}
                        placeholder="Tapez un nom ou prénom..."
                    />

                    {/* Liste de suggestions */}
                    {suggestions.length > 0 && (
                        <div className="list-group mt-1">
                            {suggestions.map(s => (
                                <button
                                    key={s.id}
                                    className="list-group-item list-group-item-action d-flex align-items-center gap-2"
                                    onClick={() => handleSelect(s)}
                                >
                                    <span className="badge bg-secondary">{s.civilite}</span>
                                    <span>{s.nom} {s.prenoms}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {loading && <p className="text-muted mt-2">Chargement du certificat...</p>}
                    {erreur && <p className="text-danger mt-2">{erreur}</p>}
                </div>
            </div>

            {/* Aperçu du certificat */}
            {certificat && (
                <>
                    <div className="card border shadow-sm mb-3">
                        <div className="card-body p-5" ref={certRef}>
                            <div className="cert">

                                {/* En-tête */}
                                <div className="cert-header text-center mb-4">
                                    <div style={{ fontSize: 20, fontWeight: 'bold', letterSpacing: 2 }}>
                                        INSTITUT INTERNATIONAL D'INGÉNIERIE DE L'EAU ET DE L'ENVIRONNEMENT
                                    </div>
                                    <div className="text-muted" style={{ fontSize: 13 }}>
                                        2iE — Ouagadougou, Burkina Faso
                                    </div>
                                    <hr className="my-3" />
                                </div>

                                {/* Titre */}
                                <div className="text-center mb-4">
                                    <span style={{
                                        fontSize: 18, fontWeight: 'bold',
                                        textTransform: 'uppercase', letterSpacing: 3,
                                        borderBottom: '2px solid black', paddingBottom: 6
                                    }}>
                                        Certificat de scolarité
                                    </span>
                                </div>

                                {/* Corps */}
                                <div style={{ fontSize: 15, lineHeight: 2.2, textAlign: 'justify' }}>
                                    <p>
                                        Le Directeur des affaires académiques de l'Institut International
                                        d'Ingénierie de l'Eau et de l'Environnement (2iE) certifie que :
                                    </p>

                                    <p>
                                        <strong>{certificat.civilite} {certificat.nom} {certificat.prenoms}</strong>,
                                        né(e) le <strong>{new Date(certificat.dateNaissance).toLocaleDateString('fr-FR')}</strong>,
                                        de nationalité <strong>{certificat.pays}</strong>,
                                    </p>

                                    <p>
                                        est régulièrement inscrit(e) au sein de notre établissement
                                        pour l'année académique <strong>{certificat.annee_academique}</strong>,
                                        en <strong>{certificat.cycle}</strong>,
                                        dans la filière <strong>{certificat.filiere}</strong>,
                                        parcours <strong>{certificat.parcours}</strong>.
                                    </p>

                                    <p>
                                        Ce certificat est délivré à l'intéressé(e) pour servir et valoir
                                        ce que de droit.
                                    </p>
                                </div>

                                {/* Pied */}
                                <div className="d-flex justify-content-between mt-5">
                                    <div className="text-center">
                                        <div className="text-muted small">Fait à Ouagadougou, le</div>
                                        <div className="fw-bold">{today}</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-muted small mb-4">Le Directeur académique</div>
                                        <div style={{ borderTop: '1px solid #000', width: 180, margin: 'auto' }} />
                                        <div className="small mt-1">Signature & Cachet</div>
                                    </div>
                                </div>

                                {/* Numéro */}
                                <div className="text-center text-muted mt-4" style={{ fontSize: 11 }}>
                                    N° {numero}
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* Bouton télécharger */}
                    <div className="d-flex justify-content-end">
                        <button className="btn btn-dark px-4" onClick={handlePrint}>
                            ⬇ Télécharger en PDF
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}