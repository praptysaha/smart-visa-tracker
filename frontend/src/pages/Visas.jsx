
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Visas() {
    const navigate = useNavigate();

    const [visas, setVisas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        country: '',
        visaType: '',
        visaNumber: '',
        issueDate: '',
        expiryDate: '',
        entriesAllowed: 'Single Entry',
        purpose: '',
        notes: ''
    });

    const fetchVisas = async () => {
        try {
            const response = await API.get('/visas');
            setVisas(response.data.visas || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to load visas.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchVisas();
        }, 0);

        return () => clearTimeout(timer);
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setForm({
            country: '',
            visaType: '',
            visaNumber: '',
            issueDate: '',
            expiryDate: '',
            entriesAllowed: 'Single Entry',
            purpose: '',
            notes: ''
        });

        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (new Date(form.expiryDate) <= new Date(form.issueDate)) {
            setMessage('Expiry date must be later than issue date.');
            return;
        }

        setSaving(true);

        try {
            if (editingId) {
                await API.put(`/visas/${editingId}`, form);
                setMessage('Visa updated successfully!');
            } else {
                await API.post('/visas', form);
                setMessage('Visa added successfully!');
            }

            resetForm();
            await fetchVisas();
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to save visa details.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (visa) => {
        setEditingId(visa._id);

        setForm({
            country: visa.country || '',
            visaType: visa.visaType || '',
            visaNumber: visa.visaNumber || '',
            issueDate: visa.issueDate?.slice(0, 10) || '',
            expiryDate: visa.expiryDate?.slice(0, 10) || '',
            entriesAllowed: visa.entriesAllowed || 'Single Entry',
            purpose: visa.purpose || '',
            notes: visa.notes || ''
        });

        setMessage('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this visa?'
        );

        if (!confirmed) return;

        try {
            await API.delete(`/visas/${id}`);
            setMessage('Visa deleted successfully!');
            await fetchVisas();
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Unable to delete visa.'
            );
        }
    };

    const getVisaStatus = (expiryDate, status) => {
        if (status === 'Cancelled') return 'Cancelled';

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiry = new Date(expiryDate);
        expiry.setHours(0, 0, 0, 0);

        const daysLeft = Math.ceil(
            (expiry - today) / (1000 * 60 * 60 * 24)
        );

        if (daysLeft < 0) return 'Expired';
        if (daysLeft <= 30) return `Expiring Soon (${daysLeft} days)`;

        return 'Active';
    };

    const getStatusClass = (status) => {
        if (status === 'Expired') return 'visa-status-expired';
        if (status === 'Cancelled') return 'visa-status-cancelled';
        if (status.startsWith('Expiring Soon')) {
            return 'visa-status-warning';
        }

        return 'visa-status-active';
    };

    return (
        <div className="visa-page">
            <button
                className="visa-back-button"
                onClick={() => navigate('/dashboard')}
            >
                ← Back to Dashboard
            </button>

            <div className="visa-page-header">
                <h1>Visa Management</h1>
                <p>Manage your visa details and monitor expiry dates.</p>
            </div>

            <div className="visa-form-card">
                <h2>{editingId ? 'Update Visa' : 'Add New Visa'}</h2>

                <form onSubmit={handleSubmit}>
                    <div className="visa-form-grid">
                        <div className="visa-field">
                            <label>Destination Country *</label>
                            <input
                                type="text"
                                name="country"
                                value={form.country}
                                onChange={handleChange}
                                placeholder="e.g. Japan"
                                required
                            />
                        </div>

                        <div className="visa-field">
                            <label>Visa Type *</label>
                            <input
                                type="text"
                                name="visaType"
                                value={form.visaType}
                                onChange={handleChange}
                                placeholder="e.g. Tourist Visa"
                                required
                            />
                        </div>

                        <div className="visa-field">
                            <label>Visa Number</label>
                            <input
                                type="text"
                                name="visaNumber"
                                value={form.visaNumber}
                                onChange={handleChange}
                                placeholder="Use a test number only"
                            />
                        </div>

                        <div className="visa-field">
                            <label>Entries Allowed</label>
                            <select
                                name="entriesAllowed"
                                value={form.entriesAllowed}
                                onChange={handleChange}
                            >
                                <option value="Single Entry">Single Entry</option>
                                <option value="Multiple Entry">Multiple Entry</option>
                            </select>
                        </div>

                        <div className="visa-field">
                            <label>Issue Date *</label>
                            <input
                                type="date"
                                name="issueDate"
                                value={form.issueDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="visa-field">
                            <label>Expiry Date *</label>
                            <input
                                type="date"
                                name="expiryDate"
                                value={form.expiryDate}
                                onChange={handleChange}
                                min={form.issueDate || undefined}
                                required
                            />
                        </div>

                        <div className="visa-field">
                            <label>Purpose of Visit</label>
                            <input
                                type="text"
                                name="purpose"
                                value={form.purpose}
                                onChange={handleChange}
                                placeholder="e.g. Tourism"
                            />
                        </div>

                        <div className="visa-field visa-full-width">
                            <label>Additional Notes</label>
                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                placeholder="Enter any additional information"
                                rows="3"
                            />
                        </div>
                    </div>

                    <div className="visa-form-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Visa'
                                    : 'Add Visa'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="visa-cancel-button"
                                onClick={resetForm}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {message && (
                <div className="visa-message" role="status">
                    {message}
                </div>
            )}

            <div className="visa-list-section">
                <h2>My Visas</h2>

                {loading ? (
                    <p>Loading visas...</p>
                ) : visas.length === 0 ? (
                    <div className="visa-empty-state">
                        <h3>No Visa Records Found</h3>
                        <p>Add your first visa using the form above.</p>
                    </div>
                ) : (
                    <div className="visa-list-grid">
                        {visas.map((visa) => {
                            const status = getVisaStatus(
                                visa.expiryDate,
                                visa.status
                            );

                            return (
                                <div className="visa-card" key={visa._id}>
                                    <div className="visa-card-header">
                                        <div>
                                            <h3>{visa.country}</h3>
                                            <p>{visa.visaType}</p>
                                        </div>

                                        <span className={getStatusClass(status)}>
                                            {status}
                                        </span>
                                    </div>

                                    <div className="visa-card-details">
                                        <p>
                                            <strong>Visa Number:</strong>{' '}
                                            {visa.visaNumber || 'Not provided'}
                                        </p>
                                        <p>
                                            <strong>Issue Date:</strong>{' '}
                                            {new Date(visa.issueDate).toLocaleDateString()}
                                        </p>
                                        <p>
                                            <strong>Expiry Date:</strong>{' '}
                                            {new Date(visa.expiryDate).toLocaleDateString()}
                                        </p>
                                        <p>
                                            <strong>Entries:</strong>{' '}
                                            {visa.entriesAllowed}
                                        </p>
                                        <p>
                                            <strong>Purpose:</strong>{' '}
                                            {visa.purpose || 'Not specified'}
                                        </p>

                                        {visa.notes && (
                                            <p>
                                                <strong>Notes:</strong> {visa.notes}
                                            </p>
                                        )}
                                    </div>

                                    <div className="visa-card-actions">
                                        <button onClick={() => handleEdit(visa)}>
                                            Edit
                                        </button>

                                        <button
                                            className="visa-delete-button"
                                            onClick={() => handleDelete(visa._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Visas;
