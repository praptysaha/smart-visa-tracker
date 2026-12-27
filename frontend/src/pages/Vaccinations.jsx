
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Syringe, Plus, Edit, Trash2 } from 'lucide-react';
import API from '../services/api';
import './Vaccinations.css';

const initialForm = {
    vaccineName: '',
    doseNumber: 1,
    vaccinationDate: '',
    nextDueDate: '',
    administeredBy: '',
    notes: ''
};

function Vaccinations() {
    const navigate = useNavigate();

    const [vaccinations, setVaccinations] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const fetchVaccinations = () => {
        API.get('/vaccinations')
            .then((response) => {
                setVaccinations(response.data.vaccinations || []);
            })
            .catch((error) => {
                setMessage(
                    error.response?.data?.message ||
                    'Unable to load vaccination records.'
                );
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        let active = true;

        API.get('/vaccinations')
            .then((response) => {
                if (active) {
                    setVaccinations(response.data.vaccinations || []);
                }
            })
            .catch((error) => {
                if (active) {
                    setMessage(
                        error.response?.data?.message ||
                        'Unable to load vaccination records.'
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

        if (!form.vaccineName.trim() || !form.vaccinationDate) {
            setMessage('Vaccine name and vaccination date are required.');
            return;
        }

        if (
            form.nextDueDate &&
            form.nextDueDate < form.vaccinationDate
        ) {
            setMessage('Next due date cannot be before vaccination date.');
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ...form,
                vaccineName: form.vaccineName.trim(),
                doseNumber: Number(form.doseNumber),
                nextDueDate: form.nextDueDate || null
            };

            if (editingId) {
                await API.put(`/vaccinations/${editingId}`, payload);
                setMessage('Vaccination record updated successfully.');
            } else {
                await API.post('/vaccinations', payload);
                setMessage('Vaccination record added successfully.');
            }

            resetForm();
            fetchVaccinations();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to save vaccination record.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (record) => {
        setEditingId(record._id);
        setForm({
            vaccineName: record.vaccineName || '',
            doseNumber: record.doseNumber || 1,
            vaccinationDate: record.vaccinationDate
                ? record.vaccinationDate.slice(0, 10)
                : '',
            nextDueDate: record.nextDueDate
                ? record.nextDueDate.slice(0, 10)
                : '',
            administeredBy: record.administeredBy || '',
            notes: record.notes || ''
        });

        setMessage('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this vaccination record?'
        );

        if (!confirmed) return;

        try {
            await API.delete(`/vaccinations/${id}`);
            setMessage('Vaccination record deleted successfully.');
            fetchVaccinations();

            if (editingId === id) resetForm();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to delete vaccination record.'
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

    return (
        <div className="vaccination-page">
            <header className="vaccination-header">
                <button
                    className="vaccination-back-button"
                    onClick={() => navigate('/dashboard')}
                >
                    <ArrowLeft size={17} /> Back to Dashboard
                </button>

                <h1>Vaccination Management</h1>
                <p>
                    Store and manage your vaccination history and upcoming
                    dose information.
                </p>
            </header>

            {message && (
                <div className="vaccination-message" role="status">
                    {message}
                </div>
            )}

            <section className="vaccination-form-card">
                <h2>
                    {editingId ? 'Update Vaccination Record' : 'Add New Vaccination'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="vaccination-form-grid">
                        <div className="vaccination-field">
                            <label htmlFor="vaccineName">Vaccine Name *</label>
                            <input
                                id="vaccineName"
                                name="vaccineName"
                                value={form.vaccineName}
                                onChange={handleChange}
                                placeholder="Enter vaccine name"
                                required
                            />
                        </div>

                        <div className="vaccination-field">
                            <label htmlFor="doseNumber">Dose Number *</label>
                            <input
                                id="doseNumber"
                                name="doseNumber"
                                type="number"
                                min="1"
                                value={form.doseNumber}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="vaccination-field">
                            <label htmlFor="vaccinationDate">
                                Vaccination Date *
                            </label>
                            <input
                                id="vaccinationDate"
                                name="vaccinationDate"
                                type="date"
                                value={form.vaccinationDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="vaccination-field">
                            <label htmlFor="nextDueDate">Next Due Date</label>
                            <input
                                id="nextDueDate"
                                name="nextDueDate"
                                type="date"
                                min={form.vaccinationDate || undefined}
                                value={form.nextDueDate}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="vaccination-field">
                            <label htmlFor="administeredBy">
                                Administered By
                            </label>
                            <input
                                id="administeredBy"
                                name="administeredBy"
                                value={form.administeredBy}
                                onChange={handleChange}
                                placeholder="Clinic or healthcare provider"
                            />
                        </div>
                    </div>

                    <div className="vaccination-field">
                        <label htmlFor="notes">Additional Notes</label>
                        <textarea
                            id="notes"
                            name="notes"
                            rows="3"
                            value={form.notes}
                            onChange={handleChange}
                            placeholder="Enter optional notes"
                        />
                    </div>

                    <div className="vaccination-form-actions">
                        <button
                            type="submit"
                            className="vaccination-primary-button"
                            disabled={saving}
                        >
                            <Plus size={16} />
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Record'
                                    : 'Save Vaccination'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="vaccination-secondary-button"
                                onClick={resetForm}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="vaccination-list-section">
                <h2>My Vaccination Records</h2>

                {loading ? (
                    <div className="vaccination-empty-state">
                        <p>Loading vaccination records...</p>
                    </div>
                ) : vaccinations.length === 0 ? (
                    <div className="vaccination-empty-state">
                        <Syringe size={38} />
                        <h3>No Vaccination Records Found</h3>
                        <p>Add your first vaccination record to get started.</p>
                    </div>
                ) : (
                    <div className="vaccination-list-grid">
                        {vaccinations.map((record) => (
                            <article
                                className="vaccination-card"
                                key={record._id}
                            >
                                <div className="vaccination-card-header">
                                    <div>
                                        <h3>{record.vaccineName}</h3>
                                        <p>Dose {record.doseNumber || 1}</p>
                                    </div>
                                    <span className="vaccination-icon">
                                        <Syringe size={22} />
                                    </span>
                                </div>

                                <div className="vaccination-card-details">
                                    <p>
                                        <strong>Vaccination Date:</strong>{' '}
                                        {formatDate(record.vaccinationDate)}
                                    </p>
                                    <p>
                                        <strong>Next Due Date:</strong>{' '}
                                        {formatDate(record.nextDueDate)}
                                    </p>
                                    <p>
                                        <strong>Administered By:</strong>{' '}
                                        {record.administeredBy || 'Not specified'}
                                    </p>
                                </div>

                                {record.notes && (
                                    <div className="vaccination-card-notes">
                                        <strong>Notes:</strong> {record.notes}
                                    </div>
                                )}

                                <div className="vaccination-card-actions">
                                    <button
                                        className="vaccination-secondary-button"
                                        onClick={() => handleEdit(record)}
                                    >
                                        <Edit size={15} /> Edit
                                    </button>

                                    <button
                                        className="vaccination-remove-button"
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

            <div className="vaccination-disclaimer">
                This section is for personal record-keeping only. It does not
                provide medical advice or confirm vaccination requirements
                for any destination. Verify requirements with qualified
                healthcare professionals and official authorities.
            </div>
        </div>
    );
}

export default Vaccinations;
