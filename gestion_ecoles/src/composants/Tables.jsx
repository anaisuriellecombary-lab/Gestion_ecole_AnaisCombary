import { useState } from 'react';

const TAILLE_PAGE = 6; // nombre de lignes par page

export default function Tables({ data = [], title, onEdit, onDelete }) {
    const [page, setPage] = useState(1);

    if (!data || data.length === 0) {
        return <div className="alert alert-info">Aucune donnée disponible</div>;
    }

    const columns = Object.keys(data[0]).filter(col => col !== 'id');

    // calculs pagination
    const totalPages = Math.ceil(data.length / TAILLE_PAGE);
    const debut = (page - 1) * TAILLE_PAGE;
    const pageData = data.slice(debut, debut + TAILLE_PAGE);

    // reset page si les data changent (nouvelle recherche)
    const pageCorrigee = Math.min(page, totalPages);
    if (pageCorrigee !== page) setPage(pageCorrigee);

    return (
        <div className="card shadow-sm border-0">
            {title && (
                <div className="card-header bg-white fw-bold d-flex justify-content-between align-items-center">
                    <span>{title}</span>
                    <span className="text-muted fw-normal small">
                        {data.length} élément{data.length > 1 ? 's' : ''}
                    </span>
                </div>
            )}
            <div className="card-body p-0">
                <div className="table-responsive">
                    <table className="table table-hover mb-0">
                        <thead className="table-light">
                            <tr>
                                {columns.map(col => (
                                    <th key={col}>{col.toUpperCase()}</th>
                                ))}
                                {(onEdit || onDelete) && <th>ACTIONS</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {pageData.map((row, index) => (
                                <tr key={row.id || index}>
                                    {columns.map(col => (
                                        <td key={col}>{row[col] ?? '—'}</td>
                                    ))}
                                    {(onEdit || onDelete) && (
                                        <td>
                                            <div className="d-flex gap-2">
                                                {onEdit && (
                                                    <button
                                                        className="btn btn-sm btn-outline-dark"
                                                        onClick={() => onEdit(row)}
                                                    >
                                                        ✏️
                                                    </button>
                                                )}
                                                {onDelete && (
                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => onDelete(row)}
                                                    >
                                                        🗑️
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/*Pagination — affichée seulement si plus d'une page */}
            {totalPages > 1 && (
                <div className="card-footer bg-white d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                        Page {page} sur {totalPages} — lignes {debut + 1} à {Math.min(debut + TAILLE_PAGE, data.length)}
                    </small>
                    <ul className="pagination pagination-sm mb-0">
                        {/* Précédent */}
                        <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setPage(p => p - 1)}>
                                &laquo;
                            </button>
                        </li>

                        {/* Numéros de pages */}
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter(n =>
                                n === 1 ||
                                n === totalPages ||
                                Math.abs(n - page) <= 1
                            )
                            .reduce((acc, n, i, arr) => {
                                // ajoute "..." si saut de pages
                                if (i > 0 && n - arr[i - 1] > 1) {
                                    acc.push('...');
                                }
                                acc.push(n);
                                return acc;
                            }, [])
                            .map((n, i) =>
                                n === '...' ? (
                                    <li key={`dots-${i}`} className="page-item disabled">
                                        <span className="page-link">…</span>
                                    </li>
                                ) : (
                                    <li key={n} className={`page-item ${page === n ? 'active' : ''}`}>
                                        <button className="page-link" onClick={() => setPage(n)}>
                                            {n}
                                        </button>
                                    </li>
                                )
                            )
                        }

                        {/* Suivant */}
                        <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setPage(p => p + 1)}>
                                &raquo;
                            </button>
                        </li>
                    </ul>
                </div>
            )}
        </div>
    );
}