import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Table, Badge, ListGroup, InputGroup, Nav } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { API_ENDPOINTS } from '../../config/api';
import { toast } from 'react-toastify';
import VendorProductManager from './VendorProductManager';
import VendorOrderManagement from './VendorOrderManagement';
import VendorProfile from './VendorProfile';

const VendorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([
    { id: 1, shopkeeper: 'John Doe', items: 2, total: 154998, status: 'Pending', date: '2024-01-15' },
    { id: 2, shopkeeper: 'Mike Johnson', items: 1, total: 79999, status: 'Confirmed', date: '2024-01-14' }
  ]);

  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      type: 'estimation',
      content: {
        shopkeeper: 'John Doe',
        items: [
          { cartId: 1, name: 'iPhone 15', price: 79999, quantity: 1, total: 79999 }
        ],
        grandTotal: 79999,
        id: 1
      },
      sender: 'shopkeeper',
      timestamp: '2024-01-15 10:30 AM',
      status: 'delivered'
    }
  ]);

  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [editingEstimation, setEditingEstimation] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    subcategory: '',
    stock: 100
  });

  useEffect(() => {
    fetchCategories();
    if (user?.id) {
      fetchProducts();
    }
  }, [user]);

  const fetchCategories = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.categories);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length <= 1) { // Seed if empty or only the test category
          console.log('Categories empty, triggering seed...');
          await fetch(`${API_ENDPOINTS.categories.replace('AdminCategory', 'Seed')}/categories`, {
            method: 'POST'
          });
          // Re-fetch after seed
          const retryRes = await fetch(API_ENDPOINTS.categories);
          if (retryRes.ok) {
            setCategories(await retryRes.json());
          }
        } else {
          setCategories(data);
        }
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_ENDPOINTS.vendorProducts}/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleAddProduct = async () => {
    if (newProduct.name && newProduct.price && newProduct.category && user?.id) {
      const payload = {
        productName: newProduct.name,
        price: parseFloat(newProduct.price),
        discount: 0,
        stock: parseInt(newProduct.stock),
        vendorId: user.id,
        categoryId: parseInt(newProduct.category),
        subCategoryId: parseInt(newProduct.subcategory)
      };

      try {
        const response = await fetch(API_ENDPOINTS.vendorProducts, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          fetchProducts();
          setNewProduct({ name: '', price: '', description: '', category: '', subcategory: '', stock: 100 });
          setShowAddProduct(false);
          toast.success('Product added successfully!');
        } else {
          toast.error('Failed to save product to database');
        }
      } catch (error) {
        toast.error('Error connecting to server');
      }
    } else {
      toast.error('Please fill all required fields');
    }
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders(prev => prev.map(order =>
      order.id === orderId ? { ...order, status } : order
    ));
    toast.success(`Order ${status.toLowerCase()}!`);
  };

  const selectedCategory = categories.find(c => c.id === parseInt(newProduct.category));

  return (
    <div className="page-container">
      <Container fluid className="py-4">
        <Row className="mb-4">
          <Col>
            <h2>🏪 Vendor Dashboard</h2>
            <Nav variant="tabs" className="mt-3">
              <Nav.Item>
                <Nav.Link
                  active={activeTab === 'dashboard'}
                  onClick={() => setActiveTab('dashboard')}
                >
                  📊 Dashboard
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  active={activeTab === 'products'}
                  onClick={() => setActiveTab('products')}
                >
                  📦 Products
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  active={activeTab === 'orders'}
                  onClick={() => setActiveTab('orders')}
                >
                  📋 Orders
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link
                  active={activeTab === 'profile'}
                  onClick={() => setActiveTab('profile')}
                >
                  👤 Profile
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </Col>
        </Row>

        {activeTab === 'products' ? (
          <VendorProductManager />
        ) : activeTab === 'orders' ? (
          <VendorOrderManagement />
        ) : activeTab === 'profile' ? (
          <VendorProfile />
        ) : (
          <>
            <Row className="mb-4">
              <Col md={3}>
                <Card className="text-center shadow-sm">
                  <Card.Body>
                    <h3 className="text-primary">{products.length}</h3>
                    <p className="mb-0">📦 Total Products</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="text-center shadow-sm">
                  <Card.Body>
                    <h3 className="text-success">{orders.filter(o => o.status === 'Confirmed').length}</h3>
                    <p className="mb-0">✅ Confirmed Orders</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="text-center shadow-sm">
                  <Card.Body>
                    <h3 className="text-warning">{orders.filter(o => o.status === 'Pending').length}</h3>
                    <p className="mb-0">⏳ Pending Orders</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="text-center shadow-sm">
                  <Card.Body>
                    <h3 className="text-info">{chatMessages.length}</h3>
                    <p className="mb-0">💬 Chat Messages</p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}


      </Container>
    </div>
  );
};

export default VendorDashboard;