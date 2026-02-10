import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Nav } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import { chatService } from '../../services/chatService';
import ProductCatalog from './ProductCatalog';
import ShopkeeperOrderHistory from './ShopkeeperOrderHistory';
import ShopkeeperChat from './ShopkeeperChat';
import ShopkeeperProfile from './ShopkeeperProfile';
import Cart from './Cart';
import LoadingSpinner from '../common/LoadingSpinner';

const ShopkeeperDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('catalog');
    const [stats, setStats] = useState({
        totalOrders: 0,
        pendingOrders: 0,
        activeChats: 0,
        cartItems: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.shopkeeperId) {
            fetchStats();
        }
    }, [user]);

    const fetchStats = async () => {
        try {
            setLoading(true);

            // Fetch orders
            const orders = await orderService.getShopkeeperOrders(user.shopkeeperId);
            const pendingOrders = orders.filter(o => o.status === 'PENDING').length;

            // Fetch chat rooms
            const chatRooms = await chatService.getShopkeeperRooms(user.shopkeeperId);

            // Get cart items from localStorage
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');

            setStats({
                totalOrders: orders.length,
                pendingOrders: pendingOrders,
                activeChats: chatRooms.length,
                cartItems: cart.length
            });
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <LoadingSpinner message="Loading dashboard..." />;
    }

    return (
        <div className="page-container">
            <Container fluid className="py-4">
                <Row className="mb-4">
                    <Col>
                        <h2>🛒 Shopkeeper Dashboard</h2>
                        <p className="text-muted">Welcome, {user?.name}</p>
                    </Col>
                </Row>

                {/* Statistics Cards */}
                {activeTab === 'dashboard' && (
                    <>
                        <Row className="mb-4">
                            <Col md={3}>
                                <Card className="text-center shadow-sm mb-3">
                                    <Card.Body>
                                        <div className="display-4 text-primary">{stats.totalOrders}</div>
                                        <h5 className="mt-2">Total Orders</h5>
                                        <p className="text-muted">All time</p>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col md={3}>
                                <Card className="text-center shadow-sm mb-3">
                                    <Card.Body>
                                        <div className="display-4 text-warning">{stats.pendingOrders}</div>
                                        <h5 className="mt-2">Pending Orders</h5>
                                        <p className="text-muted">Awaiting confirmation</p>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col md={3}>
                                <Card className="text-center shadow-sm mb-3">
                                    <Card.Body>
                                        <div className="display-4 text-info">{stats.activeChats}</div>
                                        <h5 className="mt-2">Active Chats</h5>
                                        <p className="text-muted">With vendors</p>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col md={3}>
                                <Card className="text-center shadow-sm mb-3">
                                    <Card.Body>
                                        <div className="display-4 text-success">{stats.cartItems}</div>
                                        <h5 className="mt-2">Cart Items</h5>
                                        <p className="text-muted">Ready to order</p>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>

                        <Row>
                            <Col>
                                <Card className="shadow-sm">
                                    <Card.Body>
                                        <h5>Quick Actions</h5>
                                        <div className="d-flex gap-2 flex-wrap mt-3">
                                            <button
                                                className="btn btn-primary"
                                                onClick={() => setActiveTab('catalog')}
                                            >
                                                Browse Products
                                            </button>
                                            <button
                                                className="btn btn-success"
                                                onClick={() => setActiveTab('cart')}
                                            >
                                                View Cart ({stats.cartItems})
                                            </button>
                                            <button
                                                className="btn btn-info"
                                                onClick={() => setActiveTab('orders')}
                                            >
                                                My Orders
                                            </button>
                                            <button
                                                className="btn btn-warning"
                                                onClick={() => setActiveTab('chat')}
                                            >
                                                Chat with Vendors
                                            </button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    </>
                )}

                {/* Navigation Tabs */}
                <Nav variant="tabs" className="mt-4 mb-3">
                    <Nav.Item>
                        <Nav.Link active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')}>
                            📊 Dashboard
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link active={activeTab === 'catalog'} onClick={() => setActiveTab('catalog')}>
                            🛍️ Browse Products
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link active={activeTab === 'cart'} onClick={() => setActiveTab('cart')}>
                            🛒 Cart ({stats.cartItems})
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link active={activeTab === 'orders'} onClick={() => setActiveTab('orders')}>
                            📦 My Orders
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link active={activeTab === 'chat'} onClick={() => setActiveTab('chat')}>
                            💬 Chat ({stats.activeChats})
                        </Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link active={activeTab === 'profile'} onClick={() => setActiveTab('profile')}>
                            👤 Profile
                        </Nav.Link>
                    </Nav.Item>
                </Nav>

                {/* Tab Content */}
                <div className="mt-3">
                    {activeTab === 'catalog' && <ProductCatalog />}
                    {activeTab === 'cart' && <Cart onUpdate={fetchStats} />}
                    {activeTab === 'orders' && <ShopkeeperOrderHistory />}
                    {activeTab === 'chat' && <ShopkeeperChat />}
                    {activeTab === 'profile' && <ShopkeeperProfile />}
                </div>
            </Container>
        </div>
    );
};

export default ShopkeeperDashboard;
