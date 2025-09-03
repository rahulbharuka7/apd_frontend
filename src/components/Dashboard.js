import React, { useEffect, useState } from 'react';
import { Typography, Box, Paper, CircularProgress, Alert, Button } from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

function Dashboard() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('accessToken');
      const isAdmin = localStorage.getItem('isAdmin') === 'true';

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        let endpoint = isAdmin ? '/dashboard/admin' : '/dashboard/user';
        const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setMessage(response.data.message);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        if (err.response && err.response.status === 401) {
          setError('Session expired or invalid. Please log in again.');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('isAdmin');
          navigate('/login');
        } else if (err.response && err.response.status === 403) {
          setError('Access denied. You do not have permission to view this dashboard.');
        } else {
          setError('Failed to load dashboard data.');
        }
      }
      setLoading(false);
    };

    fetchDashboardData();
  }, [navigate]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Paper elevation={3} sx={{ padding: 3, borderRadius: 2, textAlign: 'center' }}>
      <Typography variant="h5" component="h1" gutterBottom>
        Dashboard
      </Typography>
      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Typography variant="body1">{message}</Typography>
      )}
      <Box sx={{ mt: 3 }}>
        <Button 
          variant="contained" 
          component={RouterLink} 
          to="/products"
          sx={{ mr: 2 }}
        >
          Manage Products
        </Button>
      </Box>
    </Paper>
  );
}

export default Dashboard; 