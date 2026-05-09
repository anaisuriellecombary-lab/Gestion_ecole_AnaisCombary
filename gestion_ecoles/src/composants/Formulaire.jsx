export default function Formulaire({
    colonnes, form, onChange, onSubmit, onCancel,
    loading, titre, extraFields,
    editMode = false
}) {
    return (
        <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">{titre || 'Ajouter'}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={onCancel} />
            </div>
            <div className="card-body">
                <form className="row g-3" onSubmit={onSubmit}>
                    {colonnes.map(col => (
                        <div className={col.fullWidth ? 'col-12' : 'col-md-6'} key={col.name}>
                            <label className="form-label">{col.label}</label>
                            <input
                                type={col.type || 'text'}
                                className="form-control"
                                name={col.name}
                                value={form[col.name] || ''}
                                onChange={onChange}
                                placeholder={col.placeholder || ''}
                                required={col.required !== false}
                            />
                        </div>
                    ))}

                    {extraFields}

                    <div className="col-12 d-flex justify-content-end gap-2">
                        <button type="button" className="btn btn-outline-secondary px-4" onClick={onCancel}>
                            Annuler
                        </button>
                        <button type="submit" className="btn btn-dark px-4" disabled={loading}>
                            {loading ? 'Enregistrement...' : editMode ? ' Modifier' : 'Ajouter'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}