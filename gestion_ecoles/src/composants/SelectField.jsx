import { useState, useEffect } from 'react';
import axios from 'axios';

const SelectField = ({
    label,
    name,
    apiUrl,
    labelKey,
    valueKey,
    value,
    onChange,
    required,
    formatLabel,
}) => {
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState(null);

    const getLabel = (opt) => {
        if (formatLabel) return formatLabel(opt);
        return opt[labelKey || 'libelle'];
    };

    useEffect(() => {
        axios.get(apiUrl)
            .then(res => { setOptions(res.data); setLoading(false); })
            .catch(() => { setErreur('Erreur de chargement.'); setLoading(false); });
    }, [apiUrl]);



    return (
        <div>
            <label className="form-label">{label}</label>

            {loading && <p className="text-muted small">Chargement...</p>}
            {erreur && <p className="text-danger small">{erreur}</p>}

            {!loading && !erreur && (
                <select
                    className="form-select"
                    name={name}
                    value={value}
                    onChange={onChange}
                    required={required}
                >
                    <option value=""> Select</option>
                    {options.map(opt => (
                        <option key={opt[valueKey || 'id']} value={opt[valueKey || 'id']}>
                            {getLabel(opt)}
                        </option>
                    ))}
                </select>
            )}
        </div>
    );
}

export default SelectField;