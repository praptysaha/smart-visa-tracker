
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const Reminders = () => {
    const navigate = useNavigate();

    const [reminders, setReminders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [emailLoading, setEmailLoading] = useState(false);
    const [message, setMessage] = useState('');

    const [form, setForm] = useState({
        title: '',
        description: '',
        reminderType: 'Custom',
        reminderDate: ''
    });

    const fetchReminders = async () => {
        try {
            const response = await API.get('/reminders');
            setReminders(response.data.reminders || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to load reminders.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchReminders();
        }, 0);

        return () => clearTimeout(timer);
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
            const response = await API.post('/reminders', form);

            setMessage(response.data.message);

            setForm({
                title: '',
                description: '',
                reminderType: 'Custom',
                reminderDate: ''
            });

            await fetchReminders();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to create reminder.'
            );
        }
    };

    const handleSendDueEmails = async () => {
        setEmailLoading(true);
        setMessage('');

        try {
            const response = await API.post('/email-notifications/send');

            setMessage(
                `${response.data.message} Emails sent: ${response.data.sentCount}. Failed: ${response.data.failedCount}.`
            );

            await fetchReminders();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to process reminder emails.'
            );
        } finally {
            setEmailLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            const response = await API.put(
                `/reminders/${id}/status`,
                { status }
            );

            setMessage(response.data.message);
            await fetchReminders();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to update reminder.'
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this reminder?')) {
            return;
        }

        try {
            const response = await API.delete(`/reminders/${id}`);

            setMessage(response.data.message);
            await fetchReminders();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to delete reminder.'
            );
        }
    };

    const pendingCount = reminders.filter(
        (item) => item.status === 'Pending'
    ).length;

    const completedCount = reminders.filter(
        (item) => item.status === 'Completed'
    ).length;

    const sentEmailCount = reminders.filter(
        (item) => item.emailSent === true
    ).length;

    return (
        <div className="reminders-page">

            <header className="reminders-header">
                <div>
                    <h1>Reminder Management</h1>
                    <p>Manage your important travel and expiry reminders.</p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                >
                    Back to Dashboard
                </button>
            </header>

            <section className="reminder-stats">
                <div className="reminder-stat-card">
                    <h3>{reminders.length}</h3>
                    <p>Total Reminders</p>
                </div>

                <div className="reminder-stat-card">
                    <h3>{pendingCount}</h3>
                    <p>Pending</p>
                </div>

                <div className="reminder-stat-card">
                    <h3>{completedCount}</h3>
                    <p>Completed</p>
                </div>

                <div className="reminder-stat-card">
                    <h3>{sentEmailCount}</h3>
                    <p>Emails Sent</p>
                </div>
            </section>

            <section className="reminder-form-section">
                <h2>Email Notification Management</h2>

                <p>
                    Process pending automatic expiry reminder emails.
                    Emails are sent only when their reminder dates are due.
                </p>

                <button
                    type="button"
                    onClick={handleSendDueEmails}
                    disabled={emailLoading}
                >
                    {emailLoading
                        ? 'Processing Emails...'
                        : 'Send Due Reminder Emails'}
                </button>

                <p>
                    Automatic email reminders are also scheduled daily
                    at 9:00 AM IST.
                </p>
            </section>

            <section className="reminder-form-section">
                <h2>Create Custom Reminder</h2>

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="title"
                        placeholder="Reminder title"
                        value={form.title}
                        onChange={handleChange}
                        required
                    />

                    <select
                        name="reminderType"
                        value={form.reminderType}
                        onChange={handleChange}
                        required
                    >
                        <option value="Custom">Custom</option>
                        <option value="Passport Expiry">Passport Expiry</option>
                        <option value="Visa Expiry">Visa Expiry</option>
                        <option value="Document Expiry">Document Expiry</option>
                    </select>

                    <input
                        type="date"
                        name="reminderDate"
                        value={form.reminderDate}
                        onChange={handleChange}
                        required
                    />

                    <textarea
                        name="description"
                        placeholder="Description (optional)"
                        value={form.description}
                        onChange={handleChange}
                        rows="3"
                    />

                    <button type="submit">
                        Create Reminder
                    </button>
                </form>
            </section>

            {message && (
                <p className="reminder-message" role="status">
                    {message}
                </p>
            )}

            <section className="reminder-list-section">
                <h2>My Reminders</h2>

                {loading ? (
                    <p>Loading reminders...</p>
                ) : reminders.length === 0 ? (
                    <div className="reminder-empty">
                        <h3>No Reminders Yet</h3>
                        <p>Your reminders will appear here.</p>
                    </div>
                ) : (
                    <div className="reminder-list">
                        {reminders.map((reminder) => (
                            <article
                                className="reminder-card"
                                key={reminder._id}
                            >
                                <div className="reminder-card-info">
                                    <h3>{reminder.title}</h3>

                                    <p>
                                        Type: {reminder.reminderType}
                                    </p>

                                    <p>
                                        Date: {new Date(
                                            reminder.reminderDate
                                        ).toLocaleDateString()}
                                    </p>

                                    {reminder.description && (
                                        <p>{reminder.description}</p>
                                    )}

                                    {reminder.isAutomatic && (
                                        <span className="automatic-label">
                                            Automatic · {reminder.daysBefore} days before
                                        </span>
                                    )}

                                    <span className={`reminder-status ${reminder.status.toLowerCase()}`}>
                                        {reminder.status}
                                    </span>

                                    {reminder.isAutomatic && (
                                        <p>
                                            Email Status:{' '}
                                            <strong>
                                                {reminder.emailSent
                                                    ? 'Sent'
                                                    : 'Not Sent Yet'}
                                            </strong>
                                        </p>
                                    )}

                                    {reminder.emailSentAt && (
                                        <p>
                                            Email Sent On:{' '}
                                            {new Date(
                                                reminder.emailSentAt
                                            ).toLocaleString()}
                                        </p>
                                    )}
                                </div>

                                <div className="reminder-actions">
                                    {reminder.status === 'Pending' && (
                                        <button
                                            type="button"
                                            onClick={() => handleStatusUpdate(
                                                reminder._id,
                                                'Completed'
                                            )}
                                        >
                                            Mark Completed
                                        </button>
                                    )}

                                    {reminder.status === 'Completed' && (
                                        <button
                                            type="button"
                                            onClick={() => handleStatusUpdate(
                                                reminder._id,
                                                'Pending'
                                            )}
                                        >
                                            Mark Pending
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        className="reminder-delete-btn"
                                        onClick={() => handleDelete(reminder._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Reminders;
