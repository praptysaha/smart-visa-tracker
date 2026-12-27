
import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import './Dashboard.css';

function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isMounted = true;

        API.get('/analytics')
            .then((response) => {
                if (isMounted) {
                    setAnalytics(response.data.analytics);
                    setError('');
                }
            })
            .catch((err) => {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load dashboard analytics.'
                    );
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const formatDate = (date) => {
        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const getDaysRemaining = (date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiry = new Date(date);
        expiry.setHours(0, 0, 0, 0);

        return Math.ceil(
            (expiry - today) / (1000 * 60 * 60 * 24)
        );
    };

    const getExpiryLabel = (date) => {
        const days = getDaysRemaining(date);

        if (days < 0) return `${Math.abs(days)} days overdue`;
        if (days === 0) return 'Expires today';
        return `${days} days remaining`;
    };

    const renderStatCard = (title, value, description, icon, color) => (
        <div className={`analytics-stat-card ${color}`} key={title}>
            <div className="analytics-stat-icon">{icon}</div>
            <div>
                <p>{title}</p>
                <h3>{value ?? 0}</h3>
                <span>{description}</span>
            </div>
        </div>
    );

    const renderExpiryStats = (title, stats) => {
        const items = [
            { label: 'Valid', value: stats?.valid || 0, color: 'valid' },
            { label: 'Expiring Soon', value: stats?.expiringSoon || 0, color: 'soon' },
            { label: 'Upcoming', value: stats?.upcoming || 0, color: 'upcoming' },
            { label: 'Expired', value: stats?.expired || 0, color: 'expired' }
        ];

        const total = stats?.total || 0;

        return (
            <section className="analytics-panel" key={title}>
                <h3>{title}</h3>
                <p className="analytics-panel-subtitle">
                    Total Records: {total}
                </p>

                <div className="expiry-stat-list">
                    {items.map((item) => {
                        const percentage = total
                            ? (item.value / total) * 100
                            : 0;

                        return (
                            <div className="expiry-stat-item" key={item.label}>
                                <div className="expiry-stat-heading">
                                    <span>{item.label}</span>
                                    <strong>{item.value}</strong>
                                </div>

                                <div className="expiry-progress-track">
                                    <div
                                        className={`expiry-progress-fill ${item.color}`}
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        );
    };

    const overview = analytics?.overview;

    const managementCards = [
        {
            title: 'Passport Management',
            description: 'Manage passport details and expiry dates.',
            path: '/passports',
            action: 'Manage Passports'
        },
        {
            title: 'Visa Management',
            description: 'Track visa validity and travel permissions.',
            path: '/visas',
            action: 'Manage Visas'
        },
        {
            title: 'Travel Documents',
            description: 'Organize important travel documents.',
            path: '/documents',
            action: 'Manage Documents'
        },
        {
            title: 'Reminders',
            description: 'Stay informed about upcoming expiry dates.',
            path: '/reminders',
            action: 'Manage Reminders'
        },
        {
            title: 'Travel History',
            description: 'Record and manage your past and upcoming trips.',
            path: '/travel-history',
            action: 'Manage Travel History'
        },
        {
            title: 'Destination Compliance Checklist',
            description: 'Prepare country-specific visa and travel document checklists.',
            path: '/compliance-checklists',
            action: 'Manage Checklist'
        },
        {
            title: 'Vaccination Records',
            description: 'Store vaccination history and monitor upcoming doses.',
            path: '/vaccinations',
            action: 'Manage Vaccinations'
        },
        {
            title: 'Travel Insurance',
            description: 'Manage insurance policies, coverage and expiry dates.',
            path: '/insurances',
            action: 'Manage Insurance'
        },
        {
            title: 'Visa Renewal History',
            description: 'Track previous visa expiry dates and renewal applications.',
            path: '/visa-renewals',
            action: 'Manage Visa Renewals'
        },
        {
            title: 'Visa Overstay Alerts',
            description: 'Monitor expired visa records and review potential overstay warnings.',
            path: '/overstay-alerts',
            action: 'View Overstay Alerts'
        }

    ];

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div>
                    <h1>Smart Visa Tracker</h1>
                    <p>Travel Document Management Dashboard</p>
                </div>

                <button onClick={handleLogout}>Logout</button>
            </header>

            <main className="dashboard-content analytics-dashboard">
                <div className="analytics-welcome">
                    <div>
                        <h2>Welcome, {user?.fullName || 'User'}!</h2>
                        <p>
                            Monitor your passports, visas, travel documents
                            and important expiry reminders in one place.
                        </p>
                    </div>

                    <div className="analytics-date">
                        {new Date().toLocaleDateString('en-IN', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                        })}
                    </div>
                </div>

                {loading && (
                    <div className="analytics-message">
                        Loading dashboard analytics...
                    </div>
                )}

                {error && (
                    <div className="analytics-error">
                        {error}
                        <button onClick={() => window.location.reload()}>
                            Retry
                        </button>
                    </div>
                )}

                {!loading && analytics && (
                    <>
                        <section className="analytics-section">
                            <div className="analytics-section-heading">
                                <h2>Overview Statistics</h2>
                                <p>Your travel document summary</p>
                            </div>

                            <div className="analytics-stat-grid">
                                {renderStatCard(
                                    'Total Passports',
                                    overview?.totalPassports,
                                    'Registered passports',
                                    '🛂',
                                    'blue'
                                )}

                                {renderStatCard(
                                    'Total Visas',
                                    overview?.totalVisas,
                                    `${overview?.activeVisas || 0} active visas`,
                                    '✈️',
                                    'purple'
                                )}

                                {renderStatCard(
                                    'Travel Documents',
                                    overview?.totalDocuments,
                                    'Uploaded documents',
                                    '📁',
                                    'orange'
                                )}

                                {renderStatCard(
                                    'Total Reminders',
                                    overview?.totalReminders,
                                    `${analytics.reminderStats?.pending || 0} pending reminders`,
                                    '🔔',
                                    'green'
                                )}
                            </div>
                        </section>

                        <section className="analytics-section">
                            <div className="analytics-section-heading">
                                <h2>Expiry Overview</h2>
                                <p>Monitor validity and expiry status</p>
                            </div>

                            <div className="expiry-overview-grid">
                                {renderExpiryStats(
                                    'Passport Expiry',
                                    analytics.passportStats
                                )}

                                {renderExpiryStats(
                                    'Visa Expiry',
                                    analytics.visaStats
                                )}

                                {renderExpiryStats(
                                    'Document Expiry',
                                    analytics.documentStats
                                )}
                            </div>
                        </section>

                        <section className="analytics-section">
                            <div className="analytics-section-heading">
                                <h2>Reminder Analytics</h2>
                                <p>Track your reminder progress</p>
                            </div>

                            <div className="analytics-reminder-panel">
                                <div className="reminder-analytics-card">
                                    <span>Total Reminders</span>
                                    <strong>
                                        {analytics.reminderStats?.total || 0}
                                    </strong>
                                </div>

                                <div className="reminder-analytics-card pending">
                                    <span>Pending</span>
                                    <strong>
                                        {analytics.reminderStats?.pending || 0}
                                    </strong>
                                </div>

                                <div className="reminder-analytics-card completed">
                                    <span>Completed</span>
                                    <strong>
                                        {analytics.reminderStats?.completed || 0}
                                    </strong>
                                </div>
                            </div>

                            <div className="reminder-chart">
                                <h3>Reminder Completion Chart</h3>

                                <div className="reminder-chart-track">
                                    <div
                                        className="reminder-chart-pending"
                                        style={{
                                            width: `${
                                                analytics.reminderStats?.total
                                                    ? (analytics.reminderStats.pending /
                                                        analytics.reminderStats.total) * 100
                                                    : 0
                                            }%`
                                        }}
                                    />

                                    <div
                                        className="reminder-chart-completed"
                                        style={{
                                            width: `${
                                                analytics.reminderStats?.total
                                                    ? (analytics.reminderStats.completed /
                                                        analytics.reminderStats.total) * 100
                                                    : 0
                                            }%`
                                        }}
                                    />
                                </div>

                                <div className="reminder-chart-legend">
                                    <span>🟠 Pending</span>
                                    <span>🟢 Completed</span>
                                </div>
                            </div>
                        </section>

                        <section className="analytics-section">
                            <div className="analytics-section-heading">
                                <h2>Upcoming Expiries</h2>
                                <p>Documents expiring within the next 90 days</p>
                            </div>

                            <div className="analytics-panel">
                                {analytics.upcomingExpiries?.length > 0 ? (
                                    <div className="analytics-table-wrapper">
                                        <table className="analytics-table">
                                            <thead>
                                                <tr>
                                                    <th>Document</th>
                                                    <th>Type</th>
                                                    <th>Expiry Date</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {analytics.upcomingExpiries.map((item, index) => (
                                                    <tr key={`${item.name}-${index}`}>
                                                        <td>{item.name}</td>
                                                        <td>{item.type}</td>
                                                        <td>{formatDate(item.expiryDate)}</td>
                                                        <td>
                                                            <span className="expiry-status-badge">
                                                                {getExpiryLabel(item.expiryDate)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="analytics-empty">
                                        <span>📅</span>
                                        <h3>No Upcoming Expiries</h3>
                                        <p>
                                            No documents are expiring within the next 90 days.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>

                        <section className="analytics-section">
                            <div className="analytics-section-heading">
                                <h2>Expired Document Alerts</h2>
                                <p>Items that have passed their expiry dates</p>
                            </div>

                            <div className="analytics-panel">
                                {analytics.expiredDocuments?.length > 0 ? (
                                    <div className="expired-alert-list">
                                        {analytics.expiredDocuments.map((item, index) => (
                                            <div
                                                className="expired-alert-item"
                                                key={`${item.name}-${index}`}
                                            >
                                                <div>
                                                    <strong>{item.name}</strong>
                                                    <p>{item.type} · {formatDate(item.expiryDate)}</p>
                                                </div>

                                                <span>Expired</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="analytics-empty">
                                        <span>✅</span>
                                        <h3>No Expired Documents</h3>
                                        <p>Your registered documents have no expired items.</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    </>
                )}

                <section className="analytics-section">
                    <div className="analytics-section-heading">
                        <h2>Document Management</h2>
                        <p>Quick access to your travel management tools</p>
                    </div>

                    <div className="dashboard-grid">
                        {managementCards.map((card) => (
                            <div
                                className="dashboard-card"
                                key={card.path}
                                onClick={() => navigate(card.path)}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        navigate(card.path);
                                    }
                                }}
                                role="button"
                                tabIndex={0}
                            >
                                <h3>{card.title}</h3>
                                <p>{card.description}</p>
                                <button
                                    type="button"
                                    className="dashboard-card-btn"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        navigate(card.path);
                                    }}
                                >
                                    {card.action} →
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Dashboard;
