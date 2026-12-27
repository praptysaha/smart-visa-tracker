
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function TravelHistory() {
    const navigate = useNavigate();

    const [travels, setTravels] = useState([]);
    const [visas, setVisas] = useState([]);
    const [visaUsage, setVisaUsage] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        visa: '',
        destinationCountry: '',
        travelPurpose: '',
        departureDate: '',
        returnDate: '',
        entryType: 'Other',
        notes: '',
        status: 'Planned'
    });

    const fetchData = async () => {
        try {
            const [travelResponse, visaResponse] = await Promise.all([
                API.get('/travel-history'),
                API.get('/visas')
            ]);

            setTravels(travelResponse.data.travels || []);
            setVisas(visaResponse.data.visas || []);
            setVisaUsage(travelResponse.data.visaUsage || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to load travel history.'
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

        if (name === 'visa' && value) {
            const selectedVisa = visas.find(
                (item) => item._id === value
            );

            if (selectedVisa) {
                setForm((previous) => ({
                    ...previous,
                    visa: value,
                    destinationCountry: selectedVisa.country || ''
                }));
            }
        }
    };

    const resetForm = () => {
        setForm({
            visa: '',
            destinationCountry: '',
            travelPurpose: '',
            departureDate: '',
            returnDate: '',
            entryType: 'Other',
            notes: '',
            status: 'Planned'
        });

        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (
            new Date(form.returnDate) <
            new Date(form.departureDate)
        ) {
            setMessage(
                'Return date cannot be earlier than departure date.'
            );
            return;
        }

        setSaving(true);

        try {
            const payload = {
                ...form,
                visa: form.visa || null
            };

            if (editingId) {
                await API.put(
                    `/travel-history/${editingId}`,
                    payload
                );

                setMessage('Travel history updated successfully!');
            } else {
                await API.post('/travel-history', payload);

                setMessage('Travel history added successfully!');
            }

            resetForm();
            await fetchData();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to save travel history.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (travel) => {
        setEditingId(travel._id);

        setForm({
            visa: travel.visa?._id || travel.visa || '',
            destinationCountry: travel.destinationCountry || '',
            travelPurpose: travel.travelPurpose || '',
            departureDate: travel.departureDate?.slice(0, 10) || '',
            returnDate: travel.returnDate?.slice(0, 10) || '',
            entryType: travel.entryType || 'Other',
            notes: travel.notes || '',
            status: travel.status || 'Planned'
        });

        setMessage('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this travel record?'
        );

        if (!confirmed) return;

        try {
            await API.delete(`/travel-history/${id}`);

            setMessage('Travel history deleted successfully!');
            await fetchData();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to delete travel history.'
            );
        }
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
                <h1>Travel History</h1>
                <p>
                    Record and manage your past and upcoming international trips.
                </p>
            </div>

            <div className="visa-form-card">
                <h2>
                    {editingId ? 'Update Travel Record' : 'Add New Travel Record'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="visa-form-grid">

                        <div className="visa-field">
                            <label>Link Visa (Optional)</label>
                            <select
                                name="visa"
                                value={form.visa}
                                onChange={handleChange}
                            >
                                <option value="">No Visa Selected</option>

                                {visas.map((visa) => (
                                    <option key={visa._id} value={visa._id}>
                                        {visa.country} - {visa.visaType}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="visa-field">
                            <label>Destination Country *</label>
                            <input
                                type="text"
                                name="destinationCountry"
                                value={form.destinationCountry}
                                onChange={handleChange}
                                placeholder="e.g. Japan"
                                required
                            />
                        </div>

                        <div className="visa-field">
                            <label>Travel Purpose *</label>
                            <input
                                type="text"
                                name="travelPurpose"
                                value={form.travelPurpose}
                                onChange={handleChange}
                                placeholder="e.g. Tourism"
                                required
                            />
                        </div>

                        <div className="visa-field">
                            <label>Entry Type</label>
                            <select
                                name="entryType"
                                value={form.entryType}
                                onChange={handleChange}
                            >
                                <option value="Single Entry">Single Entry</option>
                                <option value="Multiple Entry">Multiple Entry</option>
                                <option value="Visa-Free">Visa-Free</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="visa-field">
                            <label>Departure Date *</label>
                            <input
                                type="date"
                                name="departureDate"
                                value={form.departureDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="visa-field">
                            <label>Return Date *</label>
                            <input
                                type="date"
                                name="returnDate"
                                value={form.returnDate}
                                onChange={handleChange}
                                min={form.departureDate || undefined}
                                required
                            />
                        </div>

                        <div className="visa-field">
                            <label>Travel Status</label>
                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option value="Planned">Planned</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                        <div className="visa-field visa-full-width">
                            <label>Additional Notes</label>
                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                placeholder="Enter travel details or notes"
                                rows="3"
                            />
                        </div>

                    </div>

                    <div className="visa-form-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Travel Record'
                                    : 'Add Travel Record'}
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
                <h2>My Travel History</h2>

                {loading ? (
                    <p>Loading travel history...</p>
                ) : travels.length === 0 ? (
                    <div className="visa-empty-state">
                        <h3>No Travel Records Found</h3>
                        <p>Add your first travel record above.</p>
                    </div>
                ) : (
                    <div className="visa-list-grid">
                        {travels.map((travel) => (
                            <div className="visa-card" key={travel._id}>

                                <div className="visa-card-header">
                                    <div>
                                        <h3>{travel.destinationCountry}</h3>
                                        <p>{travel.travelPurpose}</p>
                                    </div>

                                    <span className="visa-status-active">
                                        {travel.status}
                                    </span>
                                </div>

                                <div className="visa-card-details">
                                    <p>
                                        <strong>Departure Date:</strong>{' '}
                                        {new Date(travel.departureDate).toLocaleDateString()}
                                    </p>

                                    <p>
                                        <strong>Return Date:</strong>{' '}
                                        {new Date(travel.returnDate).toLocaleDateString()}
                                    </p>

                                    <p>
                                        <strong>Entry Type:</strong>{' '}
                                        {travel.entryType}
                                    </p>

                                    <p>
                                        <strong>Linked Visa:</strong>{' '}
                                        {travel.visa
                                            ? `${travel.visa.country} - ${travel.visa.visaType}`
                                            : 'Not linked'}
                                    </p>

                                    {travel.visa && (
                                        <p>
                                            <strong>Visa Usage:</strong>{' '}
                                            {visaUsage.find(
                                                (item) => item.visaId === travel.visa._id
                                            )?.usageCount || 0} Completed Trips
                                        </p>
                                    )}

                                    {travel.notes && (
                                        <p>
                                            <strong>Notes:</strong>{' '}
                                            {travel.notes}
                                        </p>
                                    )}
                                </div>

                                <div className="visa-card-actions">
                                    <button onClick={() => handleEdit(travel)}>
                                        Edit
                                    </button>

                                    <button
                                        className="visa-delete-button"
                                        onClick={() => handleDelete(travel._id)}
                                    >
                                        Delete
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
}

export default TravelHistory;
