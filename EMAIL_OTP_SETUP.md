# Email OTP Verification Setup Guide

## Gmail SMTP Configuration

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account: https://myaccount.google.com/
2. Navigate to Security
3. Enable 2-Step Verification

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select "Mail" and "Other (Custom name)"
3. Enter "B2B Ecommerce" as the name
4. Click Generate
5. Copy the 16-character password

### Step 3: Update application.properties
Replace in `application.properties`:
```
spring.mail.username=your-email@gmail.com
spring.mail.password=your-16-char-app-password
```

## API Endpoints

### 1. Register User (Sends OTP)
POST /api/users/register
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password@123",
  "phone": "9876543210",
  "role": "VENDOR"
}
```

### 2. Verify OTP
POST /api/users/verify-otp
```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

### 3. Resend OTP
POST /api/users/resend-otp
```json
{
  "email": "john@example.com"
}
```

### 4. Login (Requires Email Verification)
POST /api/users/login
```json
{
  "email": "john@example.com",
  "password": "Password@123"
}
```

## Flow
1. User registers → OTP sent to email
2. User verifies OTP → Email marked as verified
3. User can now login

## Notes
- OTP expires in 5 minutes
- Users cannot login without email verification
- Admin account (admin@b2b.com) is pre-verified
