import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link as RouterLink } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container, Box } from '@mui/material';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement'; // Import ProductManagement
import ForgotPassword from './components/ForgotPassword'; // New import
import ResetPassword from './components/ResetPassword'; // New import

function App() {
  return (
    <Router>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Admin Portal
          </Typography>
          <Button color="inherit" component={RouterLink} to="/login">
            Login
          </Button>
          {/* You might want a Logout button here later */}
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ my: 4 }}>
          <Routes>
            <Route path="/login" element={<Auth />} />
            <Route path="/" element={<Auth />} /> {/* Default to login */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<ProductManagement />} /> {/* New route for ProductManagement */}
            <Route path="/forgot-password" element={<ForgotPassword />} /> {/* New route for Forgot Password */}
            <Route path="/reset-password/:token" element={<ResetPassword />} /> {/* New route for Reset Password */}
          </Routes>
        </Box>
      </Container>
    </Router>
  );
}

export default App;