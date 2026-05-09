const Search = ({ searchterm, handleChange, placeholder = "Rechercher..." }) => {

    const handleClear = () => {
        handleChange({ target: { value: '' } });
    };

    return (
        <div className="input-group mb-3">

            <span className="input-group-text bg-white border-end-0">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="7" cy="7" r="4.5" stroke="#6c757d" strokeWidth="1.4" />
                    <path d="M10.5 10.5L13 13" stroke="#6c757d" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
            </span>

            <input
                type="text"
                className="form-control border-start-0 ps-0"
                value={searchterm}
                onChange={handleChange}
                placeholder={placeholder}
            />

            {searchterm && (
                <button
                    className="btn btn-outline-secondary border-start-0"
                    type="button"
                    onClick={handleClear}
                    title="Effacer"
                >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                </button>
            )}

        </div>
    );
};

export default Search;