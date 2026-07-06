import React, { useEffect, useState } from 'react';
import { bucketListService } from '../services/bucketListService';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { useNotification } from '../context/NotificationContext';

const BucketList = () => {
  const [bucketList, setBucketList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', description: '' });
  const { showSuccess, showError } = useNotification();

  useEffect(() => {
    fetchBucketList();
  }, []);

  const fetchBucketList = async () => {
    try {
      const response = await bucketListService.getBucketList();
      setBucketList(response.data);
    } catch (error) {
      showError('Failed to fetch bucket list');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    
    try {
      await bucketListService.addToBucketList(newItem);
      showSuccess('Added to bucket list!');
      setShowModal(false);
      setNewItem({ name: '', description: '' });
      fetchBucketList();
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to add to bucket list');
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Remove this destination from your bucket list?')) return;
    
    try {
      await bucketListService.deleteFromBucketList(id);
      showSuccess('Removed from bucket list');
      fetchBucketList();
    } catch (error) {
      showError('Failed to remove from bucket list');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Bucket List</h1>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          + Add Destination
        </button>
      </div>

      {bucketList.length === 0 ? (
        <div style={styles.noData}>
          <p style={styles.noDataText}>Your bucket list is empty.</p>
          <p style={styles.noDataSubtext}>Start adding destinations you want to visit!</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {bucketList.map((item) => (
            <div key={item.id} style={styles.card}>
              <h3 style={styles.cardTitle}>{item.name}</h3>
              {item.description && (
                <p style={styles.cardDescription}>{item.description}</p>
              )}
              <div style={styles.cardFooter}>
                <span style={styles.date}>
                  Added {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="btn btn-danger"
                  style={styles.deleteBtn}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add to Bucket List"
      >
        <form onSubmit={handleAddItem}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Destination Name *</label>
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="input"
              placeholder="e.g., Paris, France"
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Description (optional)</label>
            <textarea
              value={newItem.description}
              onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              className="input"
              rows={3}
              placeholder="Why do you want to visit this place?"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={styles.modalBtn}>
            Add to Bucket List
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
  title: {
    fontSize: '2rem',
    color: '#333',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  card: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  cardTitle: {
    fontSize: '1.25rem',
    marginBottom: '12px',
    color: '#333',
  },
  cardDescription: {
    color: '#666',
    lineHeight: '1.6',
    marginBottom: '16px',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '16px',
    borderTop: '1px solid #e5e7eb',
  },
  date: {
    fontSize: '0.875rem',
    color: '#9ca3af',
  },
  deleteBtn: {
    padding: '6px 12px',
    fontSize: '0.875rem',
  },
  noData: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  noDataText: {
    fontSize: '1.25rem',
    color: '#333',
    marginBottom: '8px',
  },
  noDataSubtext: {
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
};

export default BucketList;
