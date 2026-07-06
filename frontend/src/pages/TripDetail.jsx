import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { tripService } from '../services/tripService';
import { destinationService } from '../services/destinationService';
import { photoService } from '../services/photoService';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import { format } from 'date-fns';

const TripDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  
  const [trip, setTrip] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Destination modal state
  const [showDestinationModal, setShowDestinationModal] = useState(false);
  const [newDestination, setNewDestination] = useState({ name: '', description: '' });
  
  // Photo upload state
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    fetchTripData();
  }, [id]);

  const fetchTripData = async () => {
    try {
      const [tripRes, destRes, photoRes] = await Promise.all([
        tripService.getTripById(id),
        destinationService.getDestinationsByTrip(id),
        photoService.getPhotosByTrip(id),
      ]);
      setTrip(tripRes);
      setDestinations(destRes);
      setPhotos(photoRes);
    } catch (error) {
      showError('Failed to fetch trip details');
      navigate('/trips');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async () => {
    if (!window.confirm('Are you sure you want to delete this trip?')) return;
    
    try {
      await tripService.deleteTrip(id);
      showSuccess('Trip deleted successfully');
      navigate('/trips');
    } catch (error) {
      showError('Failed to delete trip');
    }
  };

  const handleAddDestination = async (e) => {
    e.preventDefault();
    try {
      await destinationService.addDestination(id, newDestination);
      showSuccess('Destination added successfully');
      setShowDestinationModal(false);
      setNewDestination({ name: '', description: '' });
      fetchTripData();
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to add destination');
    }
  };

  const handleDeleteDestination = async (destId) => {
    if (!window.confirm('Delete this destination?')) return;
    
    try {
      await destinationService.deleteDestination(destId);
      showSuccess('Destination deleted');
      fetchTripData();
    } catch (error) {
      showError('Failed to delete destination');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    
    try {
      await photoService.uploadPhoto(id, selectedFile, photoCaption);
      showSuccess('Photo uploaded successfully');
      setShowPhotoModal(false);
      setSelectedFile(null);
      setPhotoCaption('');
      setPreviewUrl(null);
      fetchTripData();
    } catch (error) {
      showError('Failed to upload photo');
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!window.confirm('Delete this photo?')) return;
    
    try {
      await photoService.deletePhoto(photoId);
      showSuccess('Photo deleted');
      fetchTripData();
    } catch (error) {
      showError('Failed to delete photo');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Link to="/trips" style={styles.backLink}>← Back to Trips</Link>
        <div style={styles.headerActions}>
          <Link to={`/trips/${id}/edit`} className="btn btn-secondary">Edit Trip</Link>
          <button onClick={handleDeleteTrip} className="btn btn-danger">Delete Trip</button>
        </div>
      </div>

      <div style={styles.tripHeader}>
        <h1 style={styles.title}>{trip.title}</h1>
        <p style={styles.location}>{trip.location}</p>
        <p style={styles.date}>
          {format(new Date(trip.startDate), 'MMMM dd, yyyy')}
          {trip.endDate && ` - ${format(new Date(trip.endDate), 'MMMM dd, yyyy')}`}
        </p>
        {trip.description && <p style={styles.description}>{trip.description}</p>}
      </div>

      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Destinations ({destinations.length})</h2>
          <button onClick={() => setShowDestinationModal(true)} className="btn btn-primary">
            + Add Destination
          </button>
        </div>
        {destinations.length === 0 ? (
          <p style={styles.noData}>No destinations added yet.</p>
        ) : (
          <div style={styles.destinationsList}>
            {destinations.map((dest) => (
              <div key={dest.id} style={styles.destinationCard}>
                <h4 style={styles.destinationName}>{dest.name}</h4>
                {dest.description && <p style={styles.destinationDesc}>{dest.description}</p>}
                <button onClick={() => handleDeleteDestination(dest.id)} className="btn btn-danger" style={styles.deleteBtn}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Photos ({photos.length})</h2>
          <button onClick={() => setShowPhotoModal(true)} className="btn btn-primary">
            + Upload Photo
          </button>
        </div>
        {photos.length === 0 ? (
          <p style={styles.noData}>No photos uploaded yet.</p>
        ) : (
          <div style={styles.photosGrid}>
            {photos.map((photo) => (
              <div key={photo.id} style={styles.photoCard}>
                <img src={photo.url} alt={photo.caption || 'Trip photo'} style={styles.photo} />
                {photo.caption && <p style={styles.photoCaption}>{photo.caption}</p>}
                <button onClick={() => handleDeletePhoto(photo.id)} className="btn btn-danger" style={styles.deleteBtn}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Destination Modal */}
      <Modal
        isOpen={showDestinationModal}
        onClose={() => setShowDestinationModal(false)}
        title="Add Destination"
      >
        <form onSubmit={handleAddDestination}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Destination Name</label>
            <input
              type="text"
              value={newDestination.name}
              onChange={(e) => setNewDestination({ ...newDestination, name: e.target.value })}
              className="input"
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Description (optional)</label>
            <textarea
              value={newDestination.description}
              onChange={(e) => setNewDestination({ ...newDestination, description: e.target.value })}
              className="input"
              rows={3}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={styles.modalBtn}>
            Add Destination
          </button>
        </form>
      </Modal>

      {/* Photo Upload Modal */}
      <Modal
        isOpen={showPhotoModal}
        onClose={() => setShowPhotoModal(false)}
        title="Upload Photo"
      >
        <form onSubmit={handleUploadPhoto}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select Photo</label>
            <input type="file" accept="image/*" onChange={handleFileSelect} className="input" required />
          </div>
          {previewUrl && (
            <div style={styles.preview}>
              <img src={previewUrl} alt="Preview" style={styles.previewImage} />
            </div>
          )}
          <div style={styles.formGroup}>
            <label style={styles.label}>Caption (optional)</label>
            <input
              type="text"
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
              className="input"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={styles.modalBtn}>
            Upload Photo
          </button>
        </form>
      </Modal>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
  },
  backLink: {
    color: '#3b82f6',
    textDecoration: 'none',
    fontSize: '1rem',
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
  },
  tripHeader: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '30px',
  },
  title: {
    fontSize: '2rem',
    marginBottom: '8px',
    color: '#333',
  },
  location: {
    fontSize: '1.25rem',
    color: '#666',
    marginBottom: '8px',
  },
  date: {
    color: '#9ca3af',
    marginBottom: '16px',
  },
  description: {
    color: '#666',
    lineHeight: '1.6',
  },
  section: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '30px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#333',
  },
  destinationsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '16px',
  },
  destinationCard: {
    backgroundColor: '#f9fafb',
    padding: '16px',
    borderRadius: '6px',
    border: '1px solid #e5e7eb',
  },
  destinationName: {
    fontSize: '1.125rem',
    marginBottom: '8px',
    color: '#333',
  },
  destinationDesc: {
    color: '#666',
    fontSize: '0.875rem',
    marginBottom: '12px',
  },
  photosGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '16px',
  },
  photoCard: {
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
    borderRadius: '6px',
  },
  photoCaption: {
    marginTop: '8px',
    fontSize: '0.875rem',
    color: '#666',
  },
  deleteBtn: {
    padding: '4px 8px',
    fontSize: '0.875rem',
  },
  noData: {
    color: '#666',
  },
  formGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '500',
    color: '#333',
  },
  modalBtn: {
    width: '100%',
  },
  preview: {
    marginBottom: '16px',
  },
  previewImage: {
    maxWidth: '100%',
    maxHeight: '200px',
    borderRadius: '6px',
  },
};

export default TripDetail;
