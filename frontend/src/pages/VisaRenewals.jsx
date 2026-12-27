
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react';

import API from '../services/api';
import './VisaRenewals.css';

function VisaRenewals() {
    const navigate = useNavigate();

    const [visas, setVisas] = useState([]);
    const [renewals, setRenewals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        visaId: '',
        renewalApplicationDate: '',
        newIssueDate: '',
        newExpiryDate: '',
        renewalStatus: 'Pending',
        notes: ''
    });

    const fetchData = async () => {
        try {
            const [visaResponse, renewalResponse] = await Promise.all([
                API.get('/visas'),
                API.get('/visa-renewals')
            ]);

            setVisas(visaResponse.data.visas || []);
            setRenewals(renewalResponse.data.renewals || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to load visa renewal history.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchData();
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
            visaId: '',
            renewalApplicationDate: '',
            newIssueDate: '',
            newExpiryDate: '',
            renewalStatus: 'Pending',
            notes: ''
        });

        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!editingId && !form.visaId) {
            setMessage('Please select a visa.');
            return;
        }

        if (
            new Date(form.newExpiryDate) <=
            new Date(form.newIssueDate)
        ) {
            setMessage(
                'New expiry date must be later than new issue date.'
            );
            return;
        }

        setSaving(true);

        try {
            const payload = {
                renewalApplicationDate: form.renewalApplicationDate,
                newIssueDate: form.newIssueDate,
                newExpiryDate: form.newExpiryDate,
                renewalStatus: form.renewalStatus,
                notes: form.notes
            };

            if (editingId) {
                await API.put(
                    `/visa-renewals/${editingId}`,
                    payload
                );

                setMessage(
                    'Visa renewal record updated successfully!'
                );
            } else {
                await API.post('/visa-renewals', {
                    ...payload,
                    visaId: form.visaId
                });

                setMessage(
                    'Visa renewal record added successfully!'
                );
            }

            resetForm();
            await fetchData();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to save visa renewal record.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (renewal) => {
        setEditingId(renewal._id);

        setForm({
            visaId: renewal.visa?._id || renewal.visa || '',
            renewalApplicationDate:
                renewal.renewalApplicationDate?.slice(0, 10) || '',
            newIssueDate:
                renewal.newIssueDate?.slice(0, 10) || '',
            newExpiryDate:
                renewal.newExpiryDate?.slice(0, 10) || '',
            renewalStatus: renewal.renewalStatus || 'Pending',
            notes: renewal.notes || ''
        });

        setMessage('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this renewal record?'
        );

        if (!confirmed) return;

        try {
            await API.delete(`/visa-renewals/${id}`);

            setMessage(
                'Visa renewal record deleted successfully!'
            );

            await fetchData();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to delete renewal record.'
            );
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Approved':
                return 'renewal-status-approved';

            case 'Rejected':
                return 'renewal-status-rejected';

            case 'Applied':
                return 'renewal-status-applied';

            default:
                return 'renewal-status-pending';
        }
    };

    return (
        <div className="renewal-page">

            <button
                className="renewal-back-button"
                onClick={() => navigate('/dashboard')}
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </button>

            <div className="renewal-page-header">
                <div className="renewal-header-icon">
                    <RefreshCw size={28} />
                </div>

                <div>
                    <h1>Visa Renewal History</h1>

                    <p>
                        Record and manage your visa renewal applications
                        and updated validity dates.
                    </p>
                </div>
            </div>

            <div className="renewal-form-card">

                <h2>
                    {editingId
                        ? 'Update Renewal Record'
                        : 'Add New Renewal Record'}
                </h2>

                <form onSubmit={handleSubmit}>

                    <div className="renewal-form-grid">

                        {!editingId && (
                            <div className="renewal-field renewal-full-width">
                                <label>Select Visa *</label>

                                <select
                                    name="visaId"
                                    value={form.visaId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select an existing visa
                                    </option>

                                    {visas.map((visa) => (
                                        <option
                                            key={visa._id}
                                            value={visa._id}
                                        >
                                            {visa.country} - {visa.visaType}
                                        </option>
                                    ))}
                                </select>

                                {visas.length === 0 && (
                                    <small>
                                        Add a visa in Visa Management first.
                                    </small>
                                )}
                            </div>
                        )}

                        <div className="renewal-field">
                            <label>Renewal Application Date *</label>

                            <input
                                type="date"
                                name="renewalApplicationDate"
                                value={form.renewalApplicationDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="renewal-field">
                            <label>New Issue Date *</label>

                            <input
                                type="date"
                                name="newIssueDate"
                                value={form.newIssueDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="renewal-field">
                            <label>New Expiry Date *</label>

                            <input
                                type="date"
                                name="newExpiryDate"
                                value={form.newExpiryDate}
                                onChange={handleChange}
                                min={form.newIssueDate || undefined}
                                required
                            />
                        </div>

                        <div className="renewal-field">
                            <label>Renewal Status *</label>

                            <select
                                name="renewalStatus"
                                value={form.renewalStatus}
                                onChange={handleChange}
                                required
                            >
                                <option value="Pending">Pending</option>
                                <option value="Applied">Applied</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>

                        <div className="renewal-field renewal-full-width">
                            <label>Additional Notes</label>

                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                placeholder="Enter renewal application details..."
                                rows="3"
                            />
                        </div>

                    </div>

                    <div className="renewal-form-actions">

                        <button type="submit" disabled={saving}>
                            <Plus size={17} />

                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Renewal'
                                    : 'Save Renewal'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="renewal-cancel-button"
                                onClick={resetForm}
                            >
                                Cancel Edit
                            </button>
                        )}

                    </div>

                </form>
            </div>

            {message && (
                <div className="renewal-message" role="status">
                    {message}
                </div>
            )}

            <div className="renewal-list-section">

                <h2>My Visa Renewal Records</h2>

                {loading ? (
                    <p>Loading renewal records...</p>
                ) : renewals.length === 0 ? (

                    <div className="renewal-empty-state">
                        <RefreshCw size={40} />

                        <h3>No Renewal Records Found</h3>

                        <p>
                            Add your first visa renewal record to get started.
                        </p>
                    </div>

                ) : (

                    <div className="renewal-list-grid">

                        {renewals.map((renewal) => (

                            <div
                                className="renewal-card"
                                key={renewal._id}
                            >

                                <div className="renewal-card-header">

                                    <div>
                                        <h3>{renewal.country}</h3>
                                        <p>{renewal.visaType}</p>
                                    </div>

                                    <span
                                        className={getStatusClass(
                                            renewal.renewalStatus
                                        )}
                                    >
                                        {renewal.renewalStatus}
                                    </span>

                                </div>

                                <div className="renewal-card-details">

                                    <p>
                                        <strong>Previous Expiry Date:</strong>{' '}
                                        {new Date(
                                            renewal.previousExpiryDate
                                        ).toLocaleDateString()}
                                    </p>

                                    <p>
                                        <strong>Application Date:</strong>{' '}
                                        {new Date(
                                            renewal.renewalApplicationDate
                                        ).toLocaleDateString()}
                                    </p>

                                    <p>
                                        <strong>New Issue Date:</strong>{' '}
                                        {new Date(
                                            renewal.newIssueDate
                                        ).toLocaleDateString()}
                                    </p>

                                    <p>
                                        <strong>New Expiry Date:</strong>{' '}
                                        {new Date(
                                            renewal.newExpiryDate
                                        ).toLocaleDateString()}
                                    </p>

                                    {renewal.notes && (
                                        <p>
                                            <strong>Notes:</strong>{' '}
                                            {renewal.notes}
                                        </p>
                                    )}

                                </div>

                                <div className="renewal-card-actions">

                                    <button
                                        onClick={() => handleEdit(renewal)}
                                    >
                                        <Edit size={16} />
                                        Edit
                                    </button>

                                    <button
                                        className="renewal-delete-button"
                                        onClick={() =>
                                            handleDelete(renewal._id)
                                        }
                                    >
                                        <Trash2 size={16} />
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

            <div className="renewal-disclaimer">
                <p>
                    This section is for personal record-keeping only.
                    It does not submit renewal applications or verify
                    immigration decisions. Confirm all renewal requirements
                    and application status with the relevant official
                    immigration authorities.
                </p>
            </div>

        </div>
    );
}

export default VisaRenewals;
