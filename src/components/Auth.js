import React, { useState } from 'react';
import { TextField, Button, Typography, Box, Paper, Grid, Tabs, Tab, Link } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

function Auth() {
  const [tabIndex, setTabIndex] = useState(0);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false); // Only for signup, if needed
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
    setError(''); // Clear error on tab change
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/signin`, {
        username,
        password,
      });
      const { access_token, is_admin } = response.data;
      localStorage.setItem('accessToken', access_token);
      localStorage.setItem('isAdmin', is_admin);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError('');
    try {
      // For simplicity, let's make is_admin always false for signup through UI unless specified
      await axios.post(`${API_BASE_URL}/auth/signup`, {
        username,
        email,
        password,
        is_admin: false, // Defaulting to false for UI signup
      });
      alert('Signup successful! You can now log in.');
      setTabIndex(0); // Switch to login tab after successful signup
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed');
    }
  };

  return (
    <Grid container justifyContent="center">
      <Grid item xs={12} sm={8} md={6} lg={4}>
        <Paper elevation={3} sx={{ padding: 3, borderRadius: 2 }}>
          <Typography variant="h5" component="h1" align="center" gutterBottom>
            Admin Portal
          </Typography>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            <Tabs value={tabIndex} onChange={handleTabChange} aria-label="auth tabs" centered>
              <Tab label="Login" />
              <Tab label="Sign Up" />
            </Tabs>
          </Box>
          {error && (
            <Typography color="error" align="center" sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}
          {tabIndex === 0 && (
            <Box component="form" onSubmit={handleLogin} sx={{ mt: 1 }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="username"
                label="Username"
                name="username"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Typography variant="body2" align="right" sx={{ mt: 1, mb: 2 }}>
                <Link href="/forgot-password" style={{ textDecoration: 'none', color: 'inherit' }}>
                  Forgot password?
                </Link>
              </Typography>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
              >
                Login
              </Button>
            </Box>
          )}
          {tabIndex === 1 && (
            <Box component="form" onSubmit={handleSignup} sx={{ mt: 1 }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="signupUsername"
                label="Username"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="signupPassword"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {/* For simplicity, isAdmin is hardcoded to false in handleSignup */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
              >
                Sign Up
              </Button>
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
}

export default Auth; 