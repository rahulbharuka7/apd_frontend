import React, { useState, useEffect } from 'react';
import { 
  Box, Button, TextField, Typography, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null); // For edit/add
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productImageUrl, setProductImageUrl] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products/`);
      setProducts(response.data);
    } catch (err) {
      setError('Failed to fetch products: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleOpenDialog = (product = null) => {
    setCurrentProduct(product);
    if (product) {
      setProductName(product.name);
      setProductDescription(product.description || '');
      setProductImageUrl(product.image_url || '');
      setProductUrl(product.product_url || '');
      setProductPrice(product.price || '');
    } else {
      setProductName('');
      setProductDescription('');
      setProductImageUrl('');
      setProductUrl('');
      setProductPrice('');
    }
    setImageFile(null);
    setError('');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentProduct(null);
  };

  const handleImageFileChange = (event) => {
    setImageFile(event.target.files[0]);
  };

  const handleExcelFileChange = (event) => {
    setExcelFile(event.target.files[0]);
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();
    setError('');

    let imageUrlToSave = productImageUrl;

    if (imageFile) {
      try {
        const formData = new FormData();
        formData.append('file', imageFile);
        const uploadResponse = await axios.post(`${API_BASE_URL}/uploadfile/`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        imageUrlToSave = uploadResponse.data.url;
      } catch (err) {
        setError('Failed to upload image: ' + (err.response?.data?.detail || err.message));
        return;
      }
    }

    const productData = {
      name: productName,
      description: productDescription,
      image_url: imageUrlToSave,
      product_url: productUrl,
      price: parseFloat(productPrice) || 0,
    };

    try {
      if (currentProduct) {
        // Edit product
        await axios.put(`${API_BASE_URL}/products/${currentProduct.id}`, productData);
      } else {
        // Add new product
        await axios.post(`${API_BASE_URL}/products/`, productData);
      }
      handleCloseDialog();
      fetchProducts(); // Refresh list
    } catch (err) {
      setError('Failed to save product: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`${API_BASE_URL}/products/${productId}`);
        fetchProducts(); // Refresh list
      } catch (err) {
        setError('Failed to delete product: ' + (err.response?.data?.detail || err.message));
      }
    }
  };

  const handleExcelUpload = async () => {
    if (!excelFile) {
      setError('Please select an Excel file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('file', excelFile);

    try {
      const response = await axios.post(`${API_BASE_URL}/upload-excel/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setError('Excel file uploaded successfully. Please refresh the page to see the products.');
      console.log('Excel file uploaded successfully:', response.data);
    } catch (err) {
      setError('Failed to upload Excel file: ' + (err.response?.data?.detail || err.message));
      console.error('Excel upload error:', err);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>Product Management</Typography>
      <Button 
        variant="contained" 
        startIcon={<AddCircleOutlineIcon />} 
        onClick={() => handleOpenDialog()}
        sx={{ mb: 3 }}
      >
        Add New Product
      </Button>

      <Box sx={{ mt: 4, mb: 2 }}>
        <Typography variant="h6" gutterBottom>Upload Products from Excel</Typography>
        <input
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          id="excel-upload-button"
          type="file"
          style={{ display: 'none' }}
          onChange={handleExcelFileChange}
        />
        <label htmlFor="excel-upload-button">
          <Button variant="contained" component="span" startIcon={<AddCircleOutlineIcon />}>
            Upload Excel File
          </Button>
        </label>
        {excelFile && <Typography variant="body2" sx={{ mt: 1 }}>Selected file: {excelFile.name}</Typography>}
        <Button
          variant="contained"
          color="primary"
          onClick={handleExcelUpload}
          disabled={!excelFile}
          sx={{ ml: 2 }}
        >
          Process Excel
        </Button>
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>
      )}

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="products table">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Image</TableCell>
              <TableCell>Product URL</TableCell>
              <TableCell>Price</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.id}</TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.description}</TableCell>
                <TableCell>
                  {product.image_url && (
                    <img src={`${API_BASE_URL}${product.image_url}`} alt={product.name} style={{ width: 50, height: 50, objectFit: 'cover' }} />
                  )}
                </TableCell>
                <TableCell>
                  {product.product_url ? 
                    <a href={product.product_url} target="_blank" rel="noopener noreferrer">Link</a>
                    : 'N/A'
                  }
                </TableCell>
                <TableCell>${product.price ? product.price.toFixed(2) : 'N/A'}</TableCell>
                <TableCell align="right">
                  <IconButton aria-label="edit" onClick={() => handleOpenDialog(product)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton aria-label="delete" onClick={() => handleDeleteProduct(product.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>{currentProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSaveProduct} sx={{ mt: 1 }}>
            <TextField
              autoFocus
              margin="dense"
              id="name"
              label="Product Name"
              type="text"
              fullWidth
              variant="standard"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
            />
            <TextField
              margin="dense"
              id="description"
              label="Description"
              type="text"
              fullWidth
              multiline
              rows={3}
              variant="standard"
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value)}
            />
            <TextField
              margin="dense"
              id="productUrl"
              label="Product URL"
              type="url"
              fullWidth
              variant="standard"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
            />
            <TextField
              margin="dense"
              id="price"
              label="Price"
              type="number"
              fullWidth
              variant="standard"
              value={productPrice}
              onChange={(e) => setProductPrice(e.target.value)}
            />
            
            <Typography variant="subtitle1" sx={{ mt: 2 }}>Current Image:</Typography>
            {productImageUrl && <img src={`${API_BASE_URL}${productImageUrl}`} alt="Current" style={{ maxWidth: '100px', maxHeight: '100px', objectFit: 'cover', marginBottom: '10px' }} />}

            <Button
              variant="contained"
              component="label"
              sx={{ mt: 2 }}
            >
              {currentProduct ? 'Change Image' : 'Upload Image'}
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleImageFileChange}
              />
            </Button>
            {imageFile && <Typography variant="body2" sx={{ mt: 1 }}>Selected: {imageFile.name}</Typography>}

          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSaveProduct} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ProductManagement; 