
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ShieldAlert } from 'lucide-react';
import API from '../services/api';
import './OverstayAlerts.css';

function OverstayAlerts() {
    const navigate = useNavigate();

    const [visas, setVisas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            API.get('/visas')
                .then((response) => {
                    setVisas(response.data.visas || []);
                    setError('');
                })
                .catch((err) => {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load visa records.'
                    );
                })
                .finally(() => setLoading(false));
        }, 0);

        return () => clearTimeout(timer);
    }, []);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const formatDate = (date) => {
        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const expiredVisas = visas.filter((visa) => {
        if (visa.status === 'Cancelled' || !visa.expiryDate) {
            return false;
        }

        const expiry = new Date(visa.expiryDate);
        expiry.setHours(0, 0, 0, 0);

        return expiry < today;
    });

    const getDaysOverdue = (date) => {
        const expiry = new Date(date);
        expiry.setHours(0, 0, 0, 0);

        return Math.floor(
            (today - expiry) / (1000 * 60 * 60 * 24)
        );
    };

    return (
        <div className="overstay-page">
            <button
                className="overstay-back-button"
                onClick={() => navigate('/dashboard')}
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </button>

            <header className="overstay-header">
                <div className="overstay-header-icon">
                    <ShieldAlert size={30} />
                </div>

                <div>
                    <h1>Visa Overstay Alerts</h1>
                    <p>
                        Monitor expired visa records and review your
                        travel status.
                    </p>
                </div>
            </header>

            <div className="overstay-warning-banner">
                <AlertTriangle size={22} />
                <div>
                    <strong>Important Notice</strong>
                    <p>
                        An expired visa does not automatically mean
                        that you have overstayed. This system only
                        identifies expired visa records. Confirm your
                        actual departure and immigration status with
                        the relevant authorities.
                    </p>
                </div>
            </div>

            {loading && (
                <div className="overstay-message">
                    Loading visa records...
                </div>
            )}

            {error && (
                <div className="overstay-error">
                    {error}
                </div>
            )}

            {!loading && !error && (
                <section className="overstay-list-section">
                    <h2>Potential Overstay Warnings</h2>

                    <p className="overstay-subtitle">
                        {expiredVisas.length} expired visa record(s) found.
                    </p>

                    {expiredVisas.length > 0 ? (
                        <div className="overstay-list">
                            {expiredVisas.map((visa) => (
                                <article
                                    className="overstay-card"
                                    key={visa._id}
                                >
                                    <div className="overstay-card-header">
                                        <div>
                                            <h3>{visa.country}</h3>
                                            <p>{visa.visaType}</p>
                                        </div>

                                        <span className="overstay-status">
                                            Expired
                                        </span>
                                    </div>

                                    <div className="overstay-details">
                                        <p>
                                            <strong>Visa Number:</strong>{' '}
                                            {visa.visaNumber || 'Not provided'}
                                        </p>

                                        <p>
                                            <strong>Expiry Date:</strong>{' '}
                                            {formatDate(visa.expiryDate)}
                                        </p>

                                        <p>
                                            <strong>Days Since Expiry:</strong>{' '}
                                            {getDaysOverdue(visa.expiryDate)} days
                                        </p>
                                    </div>

                                    <p className="overstay-card-note">
                                        Please verify your actual travel
                                        and immigration status.
                                    </p>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="overstay-empty">
                            <ShieldAlert size={42} />
                            <h3>No Expired Visa Records</h3>
                            <p>
                                No active or non-cancelled visa records
                                have passed their expiry dates.
                            </p>
                        </div>
                    )}
                </section>
            )}

            <button
                className="overstay-manage-button"
                onClick={() => navigate('/visas')}
            >
                Manage My Visas
            </button>
        </div>
    );
}

export default OverstayAlerts;
