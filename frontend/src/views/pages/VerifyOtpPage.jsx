import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const VerifyOtpPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email || '';
    
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axios.post('http://localhost:8080/api/users/verify-otp', {
                email,
                otp
            });
            
            toast.success('Email verified successfully!');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data || 'Invalid or expired OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        try {
            await axios.post('http://localhost:8080/api/users/resend-otp', { email });
            toast.success('OTP sent to your email');
        } catch (error) {
            toast.error('Failed to resend OTP');
        } finally {
            setResending(false);
        }
    };

    return (
        <Container className="py-5" style={{ minHeight: '80vh' }}>
            <div className="row justify-content-center">
                <div className="col-md-6 col-lg-4">
                    <Card className="shadow-lg border-0">
                        <Card.Body className="p-4">
                            <h2 className="text-center mb-4">Verify Email</h2>
                            
                            <Alert variant="info">
                                Enter the 6-digit OTP sent to <strong>{email}</strong>
                            </Alert>

                            <Form onSubmit={handleVerify}>
                                <Form.Group className="mb-3">
                                    <Form.Label>OTP</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Enter 6-digit OTP"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        maxLength={6}
                                        required
                                        style={{ fontSize: '1.5rem', textAlign: 'center', letterSpacing: '0.5rem' }}
                                    />
                                </Form.Group>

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
                                    onClick={handleResend}
                                    disabled={resending}
                                >
                                    {resending ? 'Sending...' : 'Resend OTP'}
                                </Button>
                            </Form>

                            <div className="text-center mt-3">
                                <small className="text-muted">
                                    OTP expires in 5 minutes
                                </small>
                            </div>
                        </Card.Body>
                    </Card>
                </div>
            </div>
        </Container>
    );
};

export default VerifyOtpPage;
