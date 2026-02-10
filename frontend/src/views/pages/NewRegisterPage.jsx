import React, { useState } from 'react';
import { Container, Card, Row, Col, Button, ProgressBar, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import UserRegisterForm from '../../components/common/UserRegisterForm';
import VendorRegisterForm from '../../components/vendor/VendorRegisterForm';
import ShopkeeperRegisterForm from '../../components/shopkeeper/ShopkeeperRegisterForm';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';

const NewRegisterPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [step, setStep] = useState(1); // 1: User Details, 2: OTP, 3: Role Details
    const [userData, setUserData] = useState(null);
    const [role, setRole] = useState('');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    // Step 1: User Registration Success
    const handleUserRegistered = (responseData, selectedRole, userEmail) => {
        setRole(selectedRole);
        setEmail(userEmail);
        setStep(2);
        toast.success('OTP sent to your email!');
    };

    // Step 2: OTP Verification
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:8080/api/users/verify-otp', { email, otp });
            setUserData(response.data.user);
            toast.success('Email verified successfully!');
            setStep(3);
        } catch (error) {
            toast.error(error.response?.data || 'Invalid or expired OTP');
        } finally {
            setLoading(false);
        }
    };

    // Resend OTP
    const handleResendOtp = async () => {
        try {
            await axios.post('http://localhost:8080/api/users/resend-otp', { email });
            toast.success('OTP sent to your email');
        } catch (error) {
            toast.error('Failed to resend OTP');
        }
    };

    // Step 3: Final Registration Success
    const handleFinalSuccess = async () => {
        try {
            const userForLogin = { ...userData, role: role };
            await login(userForLogin);
            toast.success('🎉 Registration successful! Welcome aboard.');
            
            if (role === 'VENDOR') {
                navigate('/dashboard');
            } else {
                navigate('/');
            }
        } catch (error) {
            console.error('Auto-login failed:', error);
            navigate('/login', { state: { message: 'Registration successful! Please login.' } });
        }
    };

    return (
        <Container className="py-5" style={{ minHeight: '80vh' }}>
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card className="shadow-lg border-0">
                        <Card.Body className="p-4">
                            <h2 className="text-center mb-4">Create Account</h2>

                            <ProgressBar
                                now={step === 1 ? 33 : step === 2 ? 66 : 100}
                                label={`Step ${step} of 3`}
                                className="mb-4"
                                variant="success"
                            />

                            {/* Step 1: User Registration */}
                            {step === 1 && (
                                <UserRegisterForm onSuccess={handleUserRegistered} />
                            )}

                            {/* Step 2: OTP Verification */}
                            {step === 2 && (
                                <div>
                                    <h4 className="mb-4 text-center">Step 2: Verify Email</h4>
                                    <Alert variant="info">
                                        Enter the 6-digit OTP sent to <strong>{email}</strong>
                                    </Alert>
                                    <form onSubmit={handleVerifyOtp}>
                                        <div className="mb-3">
                                            <label className="form-label">OTP</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Enter 6-digit OTP"
                                                value={otp}
                                                onChange={(e) => setOtp(e.target.value)}
                                                maxLength={6}
                                                required
                                                style={{ fontSize: '1.5rem', textAlign: 'center', letterSpacing: '0.5rem' }}
                                            />
                                        </div>
                                        <Button 
                                            variant="primary" 
                                            type="submit" 
                                            className="w-100 mb-3"
                                            disabled={loading || otp.length !== 6}
                                        >
                                            {loading ? 'Verifying...' : 'Verify OTP'}
                                        </Button>
                                        <Button 
                                            variant="outline-secondary" 
                                            className="w-100"
                                            onClick={handleResendOtp}
                                            type="button"
                                        >
                                            Resend OTP
                                        </Button>
                                    </form>
                                    <div className="text-center mt-3">
                                        <small className="text-muted">OTP expires in 5 minutes</small>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Role-Specific Details */}
                            {step === 3 && role === 'VENDOR' && (
                                <VendorRegisterForm userId={userData.id} onSuccess={handleFinalSuccess} />
                            )}

                            {step === 3 && role === 'SHOPKEEPER' && (
                                <ShopkeeperRegisterForm userId={userData.id} onSuccess={handleFinalSuccess} />
                            )}

                            <div className="text-center mt-3">
                                <small className="text-muted">
                                    Already have an account? <Button variant="link" className="p-0" onClick={() => navigate('/login')}>Login</Button>
                                </small>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default NewRegisterPage;
