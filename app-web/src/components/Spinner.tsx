import './Spinner.css';

const Spinner = () => (
  <div className="spinner-overlay">
    <div className="spinner-container">
      <div className="spinner-ring"></div>
      <div className="spinner-ring inner"></div>
      <div className="spinner-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </div>
    </div>
    <h3 className="spinner-title">Buscando en el sistema...</h3>
    <p className="spinner-text">Por favor, espera mientras procesamos tu petición</p>
  </div>
);

export default Spinner;
