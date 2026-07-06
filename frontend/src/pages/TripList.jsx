import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tripService } from '../services/tripService';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import { format } from 'date-fns';

const TripList = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location: '',
    startDate: '',
    endDate: '',
  });
  const { showError } = useNotification();

  useEffect(() => {
    fetchTrips();
  }, [filters]);

  const fetchTrips = async () => {
    try {
      const response = await tripService.getAllTrips(filters);
      setTrips(response.data);
    } catch (error) {
      showError('Failed to fetch trips');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleClearFilters = () => {
    setFilters({
      location: '',
      startDate: '',
      endDate: '',
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Trips</h1>
        <Link to="/trips/new" className="btn btn-primary">
          + Add New Trip
        </Link>
      </div>

      <div style={styles.filters}>
        <input
          type="text"
          name="location"
          placeholder="Search by location..."
          value={filters.location}
          onChange={handleFilterChange}
          className="input"
          style={styles.filterInput}
        />
        <input
          type="date"
          name="startDate"
          placeholder="Start date"
          value={filters.startDate}
          onChange={handleFilterChange}
          className="input"
          style={styles.filterInput}
        />
        <input
          type="date"
          name="endDate"
          placeholder="End date"
          value={filters.endDate}
          onChange={handleFilterChange}
          className="input"
          style={styles.filterInput}
        />
        <button onClick={handleClearFilters} className="btn btn-secondary">
          Clear Filters
        </button>
      </div>

      {trips.length === 0 ? (
        <div style={styles.noData}>
          <p>No trips found. <Link to="/trips/new" style={styles.link}>Create your first trip!</Link></p>
        </div>
      ) : (
        <div style={styles.tripsGrid}>
          {trips.map((trip) => (
            <Link key={trip.id} to={`/trips/${trip.id}`} style={styles.tripCard}>
              <h3 style={styles.tripTitle}>{trip.title}</h3>
              <p style={styles.tripLocation}>{trip.location}</p>
              <p style={styles.tripDate}>
                {format(new Date(trip.startDate), 'MMM dd, yyyy')}
                {trip.endDate && ` - ${format(new Date(trip.endDate), 'MMM dd, yyyy')}`}
              </p>
              <div style={styles.tripStats}>
                <span>{trip._count.destinations} destinations</span>
                <span>{trip._count.photos} photos</span>
              </div>
              {trip.description && (
                <p style={styles.tripDescription}>{trip.description}</p>
              )}
            </Link>
          ))}
        </div>
      )}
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
  filters: {
    display: 'flex',
    gap: '12px',
    marginBottom: '30px',
    flexWrap: 'wrap',
  },
  filterInput: {
    flex: 1,
    minWidth: '200px',
  },
  tripsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  tripCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  tripTitle: {
    fontSize: '1.25rem',
    marginBottom: '8px',
    color: '#333',
  },
  tripLocation: {
    color: '#666',
    marginBottom: '4px',
  },
  tripDate: {
    color: '#9ca3af',
    fontSize: '0.875rem',
    marginBottom: '12px',
  },
  tripStats: {
    display: 'flex',
    gap: '16px',
    fontSize: '0.875rem',
    color: '#666',
    marginBottom: '12px',
  },
  tripDescription: {
    color: '#666',
    fontSize: '0.875rem',
    lineHeight: '1.5',
  },
  noData: {
    textAlign: 'center',
    padding: '40px',
    color: '#666',
  },
  link: {
    color: '#3b82f6',
    textDecoration: 'none',
  },
};

export default TripList;
