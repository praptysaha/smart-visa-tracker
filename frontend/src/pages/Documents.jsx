
import { useEffect, useRef, useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

import {
    ArrowLeft,
    Upload,
    FileText,
    Download,
    Trash2
} from 'lucide-react';

const documentTypes = [
    'Passport Copy',
    'Visa Copy',
    'Travel Insurance',
    'Vaccination Certificate',
    'Flight Ticket',
    'Hotel Booking',
    'Identity Proof',
    'Other'
];

function Documents() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');

    const [form, setForm] = useState({
        documentName: '',
        documentType: 'Passport Copy',
        description: '',
        expiryDate: '',
        file: null
    });

    useEffect(() => {
        let active = true;

        const fetchDocuments = async () => {
            try {
                const response = await API.get('/documents');

                const data =
                    response.data.documents ||
                    response.data.data ||
                    response.data;

                if (active) {
                    setDocuments(Array.isArray(data) ? data : []);
                }
            } catch (error) {
                if (active) {
                    setMessage(
                        error.response?.data?.message ||
                        'Unable to load documents.'
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchDocuments();

        return () => {
            active = false;
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        setForm((previous) => ({
            ...previous,
            file: e.target.files[0] || null
        }));
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!form.file) {
            setMessage('Please select a document file.');
            return;
        }

        const formData = new FormData();

        formData.append('documentName', form.documentName);
        formData.append('documentType', form.documentType);
        formData.append('description', form.description);
        formData.append('expiryDate', form.expiryDate);
        formData.append('document', form.file);

        setUploading(true);

        try {
            const response = await API.post('/documents', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setMessage(
                response.data.message || 'Document uploaded successfully!'
            );

            setForm({
                documentName: '',
                documentType: 'Passport Copy',
                description: '',
                expiryDate: '',
                file: null
            });

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            const updated = await API.get('/documents');
            const data =
                updated.data.documents ||
                updated.data.data ||
                updated.data;

            setDocuments(Array.isArray(data) ? data : []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Document upload failed.'
            );
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (id, fileName) => {
        try {
            const response = await API.get(
                `/documents/${id}/download`,
                { responseType: 'blob' }
            );

            const url = window.URL.createObjectURL(
                new Blob([response.data])
            );

            const link = document.createElement('a');
            link.href = url;
            link.download = fileName || 'document';
            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
        } catch {
            setMessage('Unable to download this document.');
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this document?'
        );

        if (!confirmed) return;

        try {
            const response = await API.delete(`/documents/${id}`);

            setDocuments((previous) =>
                previous.filter((doc) => doc._id !== id)
            );

            setMessage(
                response.data.message || 'Document deleted successfully!'
            );
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to delete document.'
            );
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Not specified';

        return new Date(date).toLocaleDateString('en-IN');
    };

    return (
        <div className="documents-page">
            <header className="documents-header">
                <button
                    className="documents-back-btn"
                    onClick={() => navigate('/dashboard')}
                >
                    <ArrowLeft size={18} />
                    Back to Dashboard
                </button>

                <h1>Travel Document Management</h1>
                <p>Securely organize your important travel documents.</p>
            </header>

            {message && (
                <div className="documents-message">
                    {message}
                </div>
            )}

            <section className="documents-upload-section">
                <h2>
                    <Upload size={21} />
                    Upload New Document
                </h2>

                <form onSubmit={handleUpload}>
                    <div className="documents-form-grid">
                        <div className="documents-field">
                            <label>Document Name</label>
                            <input
                                type="text"
                                name="documentName"
                                value={form.documentName}
                                onChange={handleChange}
                                placeholder="e.g. My Passport Copy"
                                required
                            />
                        </div>

                        <div className="documents-field">
                            <label>Document Category</label>
                            <select
                                name="documentType"
                                value={form.documentType}
                                onChange={handleChange}
                                required
                            >
                                {documentTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="documents-field">
                            <label>Expiry Date (Optional)</label>
                            <input
                                type="date"
                                name="expiryDate"
                                value={form.expiryDate}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="documents-field">
                            <label>Select File (PDF, JPG, PNG)</label>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileChange}
                                required
                            />
                            <small>Maximum file size: 5 MB</small>
                        </div>
                    </div>

                    <div className="documents-field">
                        <label>Description (Optional)</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Enter a short description..."
                            rows="3"
                        />
                    </div>

                    <button
                        type="submit"
                        className="documents-upload-btn"
                        disabled={uploading}
                    >
                        <Upload size={18} />
                        {uploading ? 'Uploading...' : 'Upload Document'}
                    </button>
                </form>
            </section>

            <section className="documents-list-section">
                <h2>
                    <FileText size={21} />
                    My Travel Documents
                </h2>

                {loading ? (
                    <p>Loading documents...</p>
                ) : documents.length === 0 ? (
                    <div className="documents-empty">
                        <FileText size={40} />
                        <h3>No Documents Uploaded Yet</h3>
                        <p>Upload your first travel document above.</p>
                    </div>
                ) : (
                    <div className="documents-grid">
                        {documents.map((doc) => (
                            <article
                                className="document-card"
                                key={doc._id}
                            >
                                <div className="document-card-icon">
                                    <FileText size={28} />
                                </div>

                                <h3>{doc.documentName}</h3>
                                <p>
                                    <strong>Category:</strong>{' '}
                                    {doc.documentType}
                                </p>
                                <p>
                                    <strong>Expiry:</strong>{' '}
                                    {formatDate(doc.expiryDate)}
                                </p>
                                <p>
                                    <strong>Uploaded:</strong>{' '}
                                    {formatDate(doc.createdAt)}
                                </p>

                                {doc.description && (
                                    <p>{doc.description}</p>
                                )}

                                <div className="document-card-actions">
                                    <button
                                        onClick={() =>
                                            handleDownload(
                                                doc._id,
                                                doc.fileName
                                            )
                                        }
                                    >
                                        <Download size={16} />
                                        Download
                                    </button>

                                    <button
                                        className="document-delete-btn"
                                        onClick={() =>
                                            handleDelete(doc._id)
                                        }
                                    >
                                        <Trash2 size={16} />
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
}

export default Documents;
