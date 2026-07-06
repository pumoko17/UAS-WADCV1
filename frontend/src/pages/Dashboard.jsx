import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { statsService } from '../services/statsService';
import LoadingSpinner from '../components/LoadingSpinner';
import { format } from 'date-fns';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await statsService.getStatsSummary();
      setStats(response);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Dashboard</h1>
      
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <h3 style={styles.statLabel}>Total Trips</h3>
          <p style={styles.statValue}>{stats?.totalTrips || 0}</p>
        </div>
        <div style={styles.statCard}>
          <h3 style={styles.statLabel}>Total Destinations</h3>
          <p style={styles.statValue}>{stats?.totalDestinations || 0}</p>
        </div>
        <div style={styles.statCard}>
          <h3 style={styles.statLabel}>Total Photos</h3>
          <p style={styles.statValue}>{stats?.totalPhotos || 0}</p>
        </div>
        <div style={styles.statCard}>
          <h3 style={styles.statLabel}>Bucket List Items</h3>
          <p style={styles.statValue}>{stats?.totalBucketList || 0}</p>
        </div>
        <div style={styles.statCard}>
          <h3 style={styles.statLabel}>Unique Locations</h3>
          <p style={styles.statValue}>{stats?.uniqueLocations || 0}</p>
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Recent Trips</h2>
        {stats?.recentTrips && stats.recentTrips.length > 0 ? (
          <div style={styles.tripsList}>
            {stats.recentTrips.map((trip) => (
              <Link key={trip.id} to={`/trips/${trip.id}`} style={styles.tripCard}>
                <h3 style={styles.tripTitle}>{trip.title}</h3>
                <p style={styles.tripLocation}>{trip.location}</p>
                <p style={styles.tripDate}>
                  {format(new Date(trip.startDate), 'MMM dd, yyyy')}
                  {trip.endDate && ` - ${format(new Date(trip.endDate), 'MMM dd, yyyy')}`}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p style={styles.noData}>No trips yet. <Link to="/trips/new" style={styles.link}>Create your first trip!</Link></p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  title: {
    fontSize: '2rem',
    marginBottom: '30px',
    color: '#333',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '40px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    textAlign: 'center',
  },
  statLabel: {
    fontSize: '0.875rem',
    color: '#666',
    marginBottom: '8px',
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#3b82f6',
    margin: 0,
  },
  section: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    marginBottom: '20px',
    color: '#333',
  },
  tripsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
  tripCard: {
    backgroundColor: '#f9fafb',
    padding: '16px',
    borderRadius: '6px',
    textDecoration: 'none',
    color: 'inherit',
    border: '1px solid #e5e7eb',
    transition: 'all 0.2s',
  },
  tripTitle: {
    fontSize: '1.125rem',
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
  },
  noData: {
    color: '#666',
  },
  link: {
    color: '#3b82f6',
    textDecoration: 'none',
  },
};

export default Dashboard;
