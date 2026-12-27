import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import './ComplianceChecklist.css';

const categories = [
    'Visa',
    'Passport',
    'Insurance',
    'Vaccination',
    'Travel Documents',
    'Other'
];

function ComplianceChecklist() {
    const navigate = useNavigate();

    const [checklists, setChecklists] = useState([]);
    const [destinationCountry, setDestinationCountry] = useState('');
    const [travelPurpose, setTravelPurpose] = useState('Tourism');
    const [notes, setNotes] = useState('');
    const [items, setItems] = useState([]);
    const [newItemTitle, setNewItemTitle] = useState('');
    const [newItemCategory, setNewItemCategory] = useState('Other');
    const [newItemDescription, setNewItemDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const fetchChecklists = async () => {
        try {
            const response = await API.get('/compliance-checklists');
            setChecklists(response.data.checklists || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to load compliance checklists.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        API.get('/compliance-checklists')
            .then((response) => {
                if (isMounted) {
                    setChecklists(response.data.checklists || []);
                }
            })
            .catch((error) => {
                if (isMounted) {
                    setMessage(
                        error.response?.data?.message ||
                        'Failed to load compliance checklists.'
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

    const resetForm = () => {
        setDestinationCountry('');
        setTravelPurpose('Tourism');
        setNotes('');
        setItems([]);
        setNewItemTitle('');
        setNewItemCategory('Other');
        setNewItemDescription('');
        setEditingId(null);
    };

    const addItem = () => {
        if (!newItemTitle.trim()) {
            setMessage('Please enter a checklist item title.');
            return;
        }

        setItems((previousItems) => [
            ...previousItems,
            {
                title: newItemTitle.trim(),
                category: newItemCategory,
                description: newItemDescription.trim(),
                isCompleted: false
            }
        ]);

        setNewItemTitle('');
        setNewItemCategory('Other');
        setNewItemDescription('');
        setMessage('');
    };

    const toggleItem = (index) => {
        setItems((previousItems) =>
            previousItems.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, isCompleted: !item.isCompleted }
                    : item
            )
        );
    };

    const removeItem = (index) => {
        setItems((previousItems) =>
            previousItems.filter((_, itemIndex) => itemIndex !== index)
        );
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!destinationCountry.trim() || !travelPurpose.trim()) {
            setMessage('Destination country and travel purpose are required.');
            return;
        }

        if (items.length === 0) {
            setMessage('Please add at least one checklist item.');
            return;
        }

        setSaving(true);
        setMessage('');

        try {
            const payload = {
                destinationCountry: destinationCountry.trim(),
                travelPurpose,
                checklistItems: items,
                notes
            };

            if (editingId) {
                await API.put(
                    `/compliance-checklists/${editingId}`,
                    payload
                );
                setMessage('Compliance checklist updated successfully!');
            } else {
                await API.post('/compliance-checklists', payload);
                setMessage('Compliance checklist created successfully!');
            }

            resetForm();
            await fetchChecklists();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to save compliance checklist.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (checklist) => {
        setDestinationCountry(checklist.destinationCountry);
        setTravelPurpose(checklist.travelPurpose);
        setNotes(checklist.notes || '');
        setItems(
            checklist.checklistItems.map((item) => ({
                title: item.title,
                category: item.category,
                description: item.description || '',
                isCompleted: item.isCompleted
            }))
        );
        setEditingId(checklist._id);
        setMessage('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this checklist?')) {
            return;
        }

        try {
            await API.delete(`/compliance-checklists/${id}`);
            setMessage('Compliance checklist deleted successfully!');

            if (editingId === id) {
                resetForm();
            }

            await fetchChecklists();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to delete compliance checklist.'
            );
        }
    };

    const completedCount = (checklist) =>
        checklist.checklistItems.filter((item) => item.isCompleted).length;

    return (
        <div className="compliance-page">
            <header className="compliance-header">
                <button
                    type="button"
                    className="compliance-back-button"
                    onClick={() => navigate('/dashboard')}
                >
                    ← Back to Dashboard
                </button>

                <h1>Destination Country Compliance Checklist</h1>
                <p>
                    Organize your travel preparation and destination-specific
                    document checklist.
                </p>
            </header>

            {message && (
                <div className="compliance-message" role="status">
                    {message}
                </div>
            )}

            <section className="compliance-form-card">
                <h2>
                    {editingId ? 'Edit Checklist' : 'Create New Checklist'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="compliance-form-grid">
                        <div className="compliance-field">
                            <label htmlFor="destinationCountry">
                                Destination Country *
                            </label>
                            <input
                                id="destinationCountry"
                                type="text"
                                value={destinationCountry}
                                onChange={(event) =>
                                    setDestinationCountry(event.target.value)
                                }
                                placeholder="e.g. Japan"
                                required
                            />
                        </div>

                        <div className="compliance-field">
                            <label htmlFor="travelPurpose">
                                Travel Purpose *
                            </label>
                            <select
                                id="travelPurpose"
                                value={travelPurpose}
                                onChange={(event) =>
                                    setTravelPurpose(event.target.value)
                                }
                            >
                                <option value="Tourism">Tourism</option>
                                <option value="Business">Business</option>
                                <option value="Education">Education</option>
                                <option value="Work">Work</option>
                                <option value="Family Visit">Family Visit</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="compliance-item-builder">
                        <h3>Add Checklist Items</h3>

                        <div className="compliance-form-grid">
                            <div className="compliance-field">
                                <label htmlFor="itemTitle">Item Title *</label>
                                <input
                                    id="itemTitle"
                                    type="text"
                                    value={newItemTitle}
                                    onChange={(event) =>
                                        setNewItemTitle(event.target.value)
                                    }
                                    placeholder="e.g. Check passport validity"
                                />
                            </div>

                            <div className="compliance-field">
                                <label htmlFor="itemCategory">Category</label>
                                <select
                                    id="itemCategory"
                                    value={newItemCategory}
                                    onChange={(event) =>
                                        setNewItemCategory(event.target.value)
                                    }
                                >
                                    {categories.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="compliance-field">
                            <label htmlFor="itemDescription">Description</label>
                            <input
                                id="itemDescription"
                                type="text"
                                value={newItemDescription}
                                onChange={(event) =>
                                    setNewItemDescription(event.target.value)
                                }
                                placeholder="Optional description"
                            />
                        </div>

                        <button
                            type="button"
                            className="compliance-secondary-button"
                            onClick={addItem}
                        >
                            + Add Item
                        </button>

                        {items.length > 0 && (
                            <div className="compliance-draft-items">
                                <h4>Checklist Items ({items.length})</h4>

                                {items.map((item, index) => (
                                    <div
                                        className="compliance-draft-item"
                                        key={`${item.title}-${index}`}
                                    >
                                        <label>
                                            <input
                                                type="checkbox"
                                                checked={item.isCompleted}
                                                onChange={() => toggleItem(index)}
                                            />
                                            <span>
                                                <strong>{item.title}</strong>
                                                <small>
                                                    {item.category}
                                                    {item.description
                                                        ? ` — ${item.description}`
                                                        : ''}
                                                </small>
                                            </span>
                                        </label>

                                        <button
                                            type="button"
                                            onClick={() => removeItem(index)}
                                            className="compliance-remove-button"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="compliance-field">
                        <label htmlFor="checklistNotes">Additional Notes</label>
                        <textarea
                            id="checklistNotes"
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            placeholder="Add any additional travel preparation notes..."
                            rows="3"
                        />
                    </div>

                    <div className="compliance-form-actions">
                        <button
                            type="submit"
                            className="compliance-primary-button"
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Checklist'
                                    : 'Save Checklist'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="compliance-secondary-button"
                                onClick={resetForm}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="compliance-list-section">
                <h2>My Destination Checklists</h2>

                {loading ? (
                    <p>Loading checklists...</p>
                ) : checklists.length === 0 ? (
                    <div className="compliance-empty-state">
                        <h3>No Checklists Found</h3>
                        <p>Create your first destination checklist above.</p>
                    </div>
                ) : (
                    <div className="compliance-list-grid">
                        {checklists.map((checklist) => {
                            const completed = completedCount(checklist);
                            const total = checklist.checklistItems.length;

                            return (
                                <article
                                    className="compliance-card"
                                    key={checklist._id}
                                >
                                    <div className="compliance-card-header">
                                        <div>
                                            <h3>{checklist.destinationCountry}</h3>
                                            <p>{checklist.travelPurpose}</p>
                                        </div>
                                        <span className="compliance-progress">
                                            {completed}/{total} Completed
                                        </span>
                                    </div>

                                    <div className="compliance-progress-track">
                                        <div
                                            className="compliance-progress-fill"
                                            style={{
                                                width: total
                                                    ? `${(completed / total) * 100}%`
                                                    : '0%'
                                            }}
                                        />
                                    </div>

                                    <div className="compliance-card-items">
                                        {checklist.checklistItems.map((item, index) => (
                                            <div
                                                className="compliance-card-item"
                                                key={`${item.title}-${index}`}
                                            >
                                                <span>
                                                    {item.isCompleted ? '✓' : '○'}
                                                </span>
                                                <div>
                                                    <strong>{item.title}</strong>
                                                    <small>
                                                        {item.category}
                                                        {item.description
                                                            ? ` — ${item.description}`
                                                            : ''}
                                                    </small>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {checklist.notes && (
                                        <p className="compliance-card-notes">
                                            Notes: {checklist.notes}
                                        </p>
                                    )}

                                    <div className="compliance-card-actions">
                                        <button
                                            type="button"
                                            onClick={() => handleEdit(checklist)}
                                            className="compliance-secondary-button"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(checklist._id)}
                                            className="compliance-remove-button"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            <p className="compliance-disclaimer">
                Note: These are user-managed preparation checklists, not
                government-verified travel or immigration requirements.
                Always confirm current requirements with official sources.
            </p>
        </div>
    );
}

export default ComplianceChecklist;