
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Plus, Edit, Trash2 } from 'lucide-react';
import API from '../services/api';
import './Insurance.css';

const initialForm = {
    providerName: '',
    policyNumber: '',
    coverageType: '',
    coverageAmount: '',
    startDate: '',
    expiryDate: '',
    destinationCountry: '',
    emergencyContact: '',
    notes: ''
};

function Insurance() {
    const navigate = useNavigate();

    const [insurances, setInsurances] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        let active = true;

        API.get('/insurances')
            .then((response) => {
                if (active) {
                    setInsurances(response.data.insurances || []);
                }
            })
            .catch((error) => {
                if (active) {
                    setMessage(
                        error.response?.data?.message ||
                        'Unable to load insurance records.'
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const fetchInsurances = () => {
        API.get('/insurances')
            .then((response) => {
                setInsurances(response.data.insurances || []);
            })
            .catch((error) => {
                setMessage(
                    error.response?.data?.message ||
                    'Unable to refresh insurance records.'
                );
            })
            .finally(() => setLoading(false));
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');

        if (
            !form.providerName.trim() ||
            !form.policyNumber.trim() ||
            !form.coverageType.trim() ||
            !form.startDate ||
            !form.expiryDate
        ) {
            setMessage('Please complete all required fields.');
            return;
        }

        if (form.expiryDate < form.startDate) {
            setMessage('Expiry date cannot be before the start date.');
            return;
        }

        const amount = Number(form.coverageAmount || 0);

        if (!Number.isFinite(amount) || amount < 0) {
            setMessage('Coverage amount must be a valid non-negative number.');
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ...form,
                providerName: form.providerName.trim(),
                policyNumber: form.policyNumber.trim(),
                coverageType: form.coverageType.trim(),
                coverageAmount: amount
            };

            if (editingId) {
                await API.put(`/insurances/${editingId}`, payload);
                setMessage('Insurance record updated successfully.');
            } else {
                await API.post('/insurances', payload);
                setMessage('Insurance record added successfully.');
            }

            resetForm();
            fetchInsurances();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to save insurance record.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (record) => {
        setEditingId(record._id);

        setForm({
            providerName: record.providerName || '',
            policyNumber: record.policyNumber || '',
            coverageType: record.coverageType || '',
            coverageAmount: record.coverageAmount ?? '',
            startDate: record.startDate
                ? record.startDate.slice(0, 10)
                : '',
            expiryDate: record.expiryDate
                ? record.expiryDate.slice(0, 10)
                : '',
            destinationCountry: record.destinationCountry || '',
            emergencyContact: record.emergencyContact || '',
            notes: record.notes || ''
        });

        setMessage('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this insurance record?'
        );

        if (!confirmed) return;

        try {
            await API.delete(`/insurances/${id}`);
            setMessage('Insurance record deleted successfully.');

            if (editingId === id) resetForm();

            fetchInsurances();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to delete insurance record.'
            );
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Not specified';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC'
        });
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString('en-IN');
    };

    return (
        <div className="insurance-page">
            <header className="insurance-header">
                <button
                    className="insurance-back-button"
                    onClick={() => navigate('/dashboard')}
                >
                    <ArrowLeft size={17} /> Back to Dashboard
                </button>

                <h1>Travel Insurance Management</h1>
                <p>
                    Store and monitor your travel insurance policy details,
                    coverage and expiry dates.
                </p>
            </header>

            {message && (
                <div className="insurance-message" role="status">
                    {message}
                </div>
            )}

            <section className="insurance-form-card">
                <h2>
                    {editingId ? 'Update Insurance Record' : 'Add New Insurance'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="insurance-form-grid">
                        <div className="insurance-field">
                            <label htmlFor="providerName">Insurance Provider *</label>
                            <input
                                id="providerName"
                                name="providerName"
                                value={form.providerName}
                                onChange={handleChange}
                                placeholder="Enter provider name"
                                required
                            />
                        </div>

                        <div className="insurance-field">
                            <label htmlFor="policyNumber">Policy Number *</label>
                            <input
                                id="policyNumber"
                                name="policyNumber"
                                value={form.policyNumber}
                                onChange={handleChange}
                                placeholder="Use a test policy number"
                                required
                            />
                        </div>

                        <div className="insurance-field">
                            <label htmlFor="coverageType">Coverage Type *</label>
                            <input
                                id="coverageType"
                                name="coverageType"
                                value={form.coverageType}
                                onChange={handleChange}
                                placeholder="e.g. Travel Medical"
                                required
                            />
                        </div>

                        <div className="insurance-field">
                            <label htmlFor="coverageAmount">Coverage Amount</label>
                            <input
                                id="coverageAmount"
                                name="coverageAmount"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.coverageAmount}
                                onChange={handleChange}
                                placeholder="Enter coverage amount"
                            />
                        </div>

                        <div className="insurance-field">
                            <label htmlFor="startDate">Policy Start Date *</label>
                            <input
                                id="startDate"
                                name="startDate"
                                type="date"
                                value={form.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="insurance-field">
                            <label htmlFor="expiryDate">Policy Expiry Date *</label>
                            <input
                                id="expiryDate"
                                name="expiryDate"
                                type="date"
                                min={form.startDate || undefined}
                                value={form.expiryDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="insurance-field">
                            <label htmlFor="destinationCountry">
                                Destination Country
                            </label>
                            <input
                                id="destinationCountry"
                                name="destinationCountry"
                                value={form.destinationCountry}
                                onChange={handleChange}
                                placeholder="e.g. Japan"
                            />
                        </div>

                        <div className="insurance-field">
                            <label htmlFor="emergencyContact">
                                Emergency Contact
                            </label>
                            <input
                                id="emergencyContact"
                                name="emergencyContact"
                                value={form.emergencyContact}
                                onChange={handleChange}
                                placeholder="Optional contact details"
                            />
                        </div>
                    </div>

                    <div className="insurance-field">
                        <label htmlFor="notes">Additional Notes</label>
                        <textarea
                            id="notes"
                            name="notes"
                            rows="3"
                            value={form.notes}
                            onChange={handleChange}
                            placeholder="Enter optional policy notes"
                        />
                    </div>

                    <div className="insurance-form-actions">
                        <button
                            type="submit"
                            className="insurance-primary-button"
                            disabled={saving}
                        >
                            <Plus size={16} />
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Record'
                                    : 'Save Insurance'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="insurance-secondary-button"
                                onClick={resetForm}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="insurance-list-section">
                <h2>My Travel Insurance Records</h2>

                {loading ? (
                    <div className="insurance-empty-state">
                        <p>Loading insurance records...</p>
                    </div>
                ) : insurances.length === 0 ? (
                    <div className="insurance-empty-state">
                        <ShieldCheck size={38} />
                        <h3>No Insurance Records Found</h3>
                        <p>Add your first travel insurance record to get started.</p>
                    </div>
                ) : (
                    <div className="insurance-list-grid">
                        {insurances.map((record) => (
                            <article
                                className="insurance-card"
                                key={record._id}
                            >
                                <div className="insurance-card-header">
                                    <div>
                                        <h3>{record.providerName}</h3>
                                        <p>{record.coverageType}</p>
                                    </div>

                                    <span className="insurance-icon">
                                        <ShieldCheck size={22} />
                                    </span>
                                </div>

                                <div className="insurance-card-details">
                                    <p>
                                        <strong>Policy Number:</strong>{' '}
                                        {record.policyNumber}
                                    </p>
                                    <p>
                                        <strong>Coverage Amount:</strong>{' '}
                                        {formatAmount(record.coverageAmount)}
                                    </p>
                                    <p>
                                        <strong>Start Date:</strong>{' '}
                                        {formatDate(record.startDate)}
                                    </p>
                                    <p>
                                        <strong>Expiry Date:</strong>{' '}
                                        {formatDate(record.expiryDate)}
                                    </p>
                                    <p>
                                        <strong>Destination:</strong>{' '}
                                        {record.destinationCountry || 'Not specified'}
                                    </p>
                                    <p>
                                        <strong>Emergency Contact:</strong>{' '}
                                        {record.emergencyContact || 'Not specified'}
                                    </p>
                                </div>

                                {record.notes && (
                                    <div className="insurance-card-notes">
                                        <strong>Notes:</strong> {record.notes}
                                    </div>
                                )}

                                <div className="insurance-card-actions">
                                    <button
                                        className="insurance-secondary-button"
                                        onClick={() => handleEdit(record)}
                                    >
                                        <Edit size={15} /> Edit
                                    </button>

                                    <button
                                        className="insurance-remove-button"
                                        onClick={() => handleDelete(record._id)}
                                    >
                                        <Trash2 size={15} /> Delete
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <div className="insurance-disclaimer">
                This section is for personal record-keeping only. It does not
                verify policy validity, coverage or destination-specific
                insurance requirements. Confirm all policy details directly
                with your insurance provider and relevant official authorities.
            </div>
        </div>
    );
}

export default Insurance;
