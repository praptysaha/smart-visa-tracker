
import { useEffect, useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

function Passports() {
    const [passports, setPassports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [editingId, setEditingId] = useState(null);
    const navigate = useNavigate();

    const initialForm = {
        fullName: '',
        passportNumber: '',
        country: '',
        nationality: '',
        dateOfBirth: '',
        issueDate: '',
        expiryDate: '',
        placeOfIssue: ''
    };

    const [form, setForm] = useState(initialForm);

    const fetchPassports = async () => {
        try {
            const response = await API.get('/passports');
            setPassports(response.data.passports || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to load passport records.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        API.get('/passports')
            .then((response) => {
                if (isMounted) {
                    setPassports(response.data.passports || []);
                }
            })
            .catch((error) => {
                if (isMounted) {
                    setMessage(
                        error.response?.data?.message ||
                        'Unable to load passport records.'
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

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            if (editingId) {
                await API.put(`/passports/${editingId}`, form);
                setMessage('Passport updated successfully!');
            } else {
                await API.post('/passports', form);
                setMessage('Passport added successfully!');
            }

            setForm(initialForm);
            setEditingId(null);
            await fetchPassports();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to save passport details.'
            );
        }
    };

    const handleEdit = (passport) => {
        setEditingId(passport._id);

        setForm({
            fullName: passport.fullName || '',
            passportNumber: passport.passportNumber || '',
            country: passport.country || '',
            nationality: passport.nationality || '',
            dateOfBirth: passport.dateOfBirth?.slice(0, 10) || '',
            issueDate: passport.issueDate?.slice(0, 10) || '',
            expiryDate: passport.expiryDate?.slice(0, 10) || '',
            placeOfIssue: passport.placeOfIssue || ''
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this passport?'
        );

        if (!confirmed) return;

        try {
            await API.delete(`/passports/${id}`);
            setMessage('Passport deleted successfully!');
            await fetchPassports();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to delete passport.'
            );
        }
    };

    const getExpiryStatus = (expiryDate) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiry = new Date(expiryDate);
        expiry.setHours(0, 0, 0, 0);

        const days = Math.ceil(
            (expiry - today) / (1000 * 60 * 60 * 24)
        );

        if (days < 0) return 'Expired';
        if (days <= 30) return `Expires in ${days} days`;
        if (days <= 90) return `Expiring soon (${days} days)`;
        return 'Valid';
    };

    return (
        <div className="passport-page">
            <div className="passport-header">
                <button
                    type="button"
                    className="passport-back-button"
                    onClick={() => navigate('/dashboard')}
                >
                    ← Back to Dashboard
                </button>

                <h1>Passport Management</h1>
                <p>Manage and monitor your passport information.</p>
            </div>

            <div className="passport-form-card">
                <h2>{editingId ? 'Update Passport' : 'Add New Passport'}</h2>

                <form onSubmit={handleSubmit}>
                    <div className="passport-form-grid">
                        <input
                            name="fullName"
                            placeholder="Full Name"
                            value={form.fullName}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="passportNumber"
                            placeholder="Passport Number"
                            value={form.passportNumber}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="country"
                            placeholder="Passport Issuing Country"
                            value={form.country}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="nationality"
                            placeholder="Nationality"
                            value={form.nationality}
                            onChange={handleChange}
                            required
                        />

                        <label>
                            Date of Birth
                            <input
                                type="date"
                                name="dateOfBirth"
                                value={form.dateOfBirth}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Issue Date
                            <input
                                type="date"
                                name="issueDate"
                                value={form.issueDate}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Expiry Date
                            <input
                                type="date"
                                name="expiryDate"
                                value={form.expiryDate}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <input
                            name="placeOfIssue"
                            placeholder="Place of Issue"
                            value={form.placeOfIssue}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="passport-form-actions">
                        <button type="submit">
                            {editingId ? 'Update Passport' : 'Save Passport'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingId(null);
                                    setForm(initialForm);
                                }}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {message && (
                <p className="passport-message">{message}</p>
            )}

            <div className="passport-list-section">
                <h2>My Passports</h2>

                {loading ? (
                    <p>Loading passports...</p>
                ) : passports.length === 0 ? (
                    <p>No passport records found. Add your first passport.</p>
                ) : (
                    <div className="passport-list">
                        {passports.map((passport) => (
                            <div className="passport-card" key={passport._id}>
                                <h3>{passport.fullName}</h3>

                                <p>
                                    <strong>Passport Number:</strong>{' '}
                                    {passport.passportNumber}
                                </p>

                                <p>
                                    <strong>Country:</strong> {passport.country}
                                </p>

                                <p>
                                    <strong>Nationality:</strong>{' '}
                                    {passport.nationality}
                                </p>

                                <p>
                                    <strong>Issue Date:</strong>{' '}
                                    {new Date(passport.issueDate).toLocaleDateString()}
                                </p>

                                <p>
                                    <strong>Expiry Date:</strong>{' '}
                                    {new Date(passport.expiryDate).toLocaleDateString()}
                                </p>

                                <p>
                                    <strong>Status:</strong>{' '}
                                    {getExpiryStatus(passport.expiryDate)}
                                </p>

                                <div className="passport-card-actions">
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(passport)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(passport._id)}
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

export default Passports;
