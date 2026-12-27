# Health Management System - Backend Documentation

**Generated on:** December 27, 2026  
**Version:** 1.0

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Configuration Files](#configuration-files)
4. [Database](#database)
5. [Models](#models)
6. [Controllers](#controllers)
7. [Services](#services)
8. [Routes](#routes)
9. [Middleware](#middleware)
10. [Utilities](#utilities)
11. [Server Setup](#server-setup)
12. [Socket Server](#socket-server)

---

## Overview

The Health Management System backend is a Node.js/Express application that provides RESTful APIs for a comprehensive healthcare platform. It supports multiple user roles including patients, doctors, pharmacies, laboratories, administrators, and vendors.

### Key Features

- **Multi-role Authentication**: Patient, Doctor, Pharmacy, Laboratory, Admin, Super Admin, Vendor Owner, Vendor Staff
- **Appointment Management**: Book, manage, and conduct video consultations
- **Prescription Management**: Digital prescriptions with pharmacy sharing
- **Marketplace**: Unified marketplace for pharmacies and laboratories
- **Product Management**: Inventory management for vendors
- **Lab Test Booking**: Book laboratory tests with home collection
- **Payment Processing**: Integration with payment providers
- **AI Integration**: Gemini AI for chatbot and medical report analysis
- **Notifications**: In-app and email notifications
- **Audit Logging**: Comprehensive audit trail
- **Two-Factor Authentication**: Optional email-based 2FA

### Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (Access + Refresh tokens)
- **File Upload**: Multer
- **Real-time**: Socket.io
- **AI**: Google Gemini API
- **Cloud Storage**: Cloudinary

---

## Architecture

### Directory Structure

```
Backend/
├── config/           # Configuration files
├── Controllers/      # Request handlers
├── Database/         # Database connection
├── Middleware/       # Express middleware
├── Models/          # Mongoose schemas
├── Routes/          # API route definitions
├── Services/        # Business logic
├── socket/          # Socket.io server
├── utils/           # Utility functions
├── index.js         # Application entry point
└── server.js        # Express app setup
```

### Request Flow

```
Client Request → Routes → Middleware → Controllers → Services → Models → Database
```

---

## Configuration Files

### config/env.js

**Purpose**: Loads environment variables from .env file with UTF-8 BOM handling

**Libraries**: `dotenv`, `fs`, `path`, `fileURLToPath` from 'url'

**Description**: Handles loading of environment variables with special handling for UTF-8 BOM that can occur in Windows-created .env files.

---

### config/gemini.js

**Purpose**: Configuration for Google Gemini AI API

**Exports**: `GEMINI_CONFIG` object containing:
- API key
- Model name
- Generation configuration
- Safety settings

**Description**: Centralizes Gemini AI configuration for chatbot and report analysis features.

---

### config/systemPrompt.js

**Purpose**: System prompt for Intelli Health AI chatbot

**Exports**: `SYSTEM_PROMPT` string

**Description**: Defines the system persona and behavior for the AI health chatbot assistant.

---

## Database

### Database/db.js

**Purpose**: MongoDB database connection handler with DNS configuration fix

**Exported Functions**:
- `connectToDB()` - Connects to MongoDB using MONGO_URL from environment

**Imported Libraries**:
- `dns` (Node.js)
- `connect` from 'mongoose'

**Description**: 
- Fixes Node.js DNS SRV lookup issues on Windows by setting DNS servers to Google DNS (8.8.8.8, 8.8.4.4, 1.1.1.1)
- Establishes MongoDB connection using Mongoose
- Logs connection status

---

## Models

### Core User Models

#### User.model.js

**Purpose**: Base user account model

**Schema Fields**:
- Basic info: name, email, passwordHash, phone
- Role: patient, doctor, pharmacy, laboratory, admin, super_admin, vendor_owner, vendor_staff
- Two-factor auth: twoFactorEnabled, twoFactorSecret
- Vendor linking: vendorId (for vendor staff)
- Verification: isVerified
- Timestamps: createdAt, updatedAt

**Description**: Base authentication model for all user types in the system.

---

#### Doctor.model.js

**Purpose**: Doctor professional profile

**Schema Fields**:
- Personal: userId (ref to User), specialization, experience
- Hospital/Clinic: hospitalName, clinicAddress
- Schedule: availableSlots (object with day/time slots)
- Verification: verificationStatus (pending/verified/rejected), verifiedAt
- Ratings: rating, totalReviews
- Documents: profilePhotoUrl, licenseDocumentUrl
- Timestamps

**Description**: Extends User with doctor-specific information including specialization, availability schedule, and verification status.

---

#### PatientProfile.model.js

**Purpose**: Patient health profiles (self and dependents)

**Schema Fields**:
- Basic: userId (ref to User), name, relationship, dateOfBirth, gender
- Contact: address, city, phone, emergencyContact
- Medical: bloodType, allergies (array), medicalConditions (array)
- Consent tracking: consentForFamilyAccess
- Timestamps

**Description**: Supports multiple profiles per user (patient and family members) with medical history and consent management.

---

#### Pharmacy.model.js

**Purpose**: Pharmacy business profile

**Schema Fields**:
- Business: userId (ref to User), pharmacyName, licenseNumber
- Location: address, city, deliveryAreas (array)
- Operations: operatingHours, deliveryAvailable, deliveryFee
- Verification: verificationStatus, verifiedAt
- Ratings: rating, totalReviews
- Documents: licenseDocumentUrl, logoUrl
- Timestamps

**Description**: Pharmacy profile with delivery capabilities and verification workflow.

---

#### Laboratory.model.js

**Purpose**: Laboratory business profile

**Schema Fields**:
- Business: userId (ref to User), laboratoryName, licenseNumber
- Location: address, city, serviceArea (array)
- Operations: operatingHours, homeCollectionAvailable, homeCollectionFee
- Tests: availableTests (array of ref to LabTest)
- Verification: verificationStatus, verifiedAt
- Ratings: rating, totalReviews
- Documents: licenseDocumentUrl, logoUrl
- Timestamps

**Description**: Laboratory profile with test catalog and home collection capabilities.

---

#### Vendor.model.js

**Purpose**: Vendor system for marketplace (pharmacy/laboratory)

**Schema Fields**:
- Business: ownerUserId (ref to User), businessName, type (pharmacy/laboratory)
- Licensing: licenseNumber, licenseDocumentUrl
- Location: address, city, serviceArea, contactInfo
- Operations: operatingHours, deliveryAvailable, deliveryAreas, homeCollectionAvailable, homeCollectionFee
- Status: status (pending/approved/rejected/suspended), approvedAt, approvedBy, rejectionReason, suspendedReason
- Financial: payoutDetails, commissionRate
- Branding: logoUrl, description
- Timestamps

**Description**: Unified vendor model for marketplace with status workflow (pending → approved → suspended) and financial tracking.

---

#### VendorStaff.model.js

**Purpose**: Vendor staff with role-based permissions

**Schema Fields**:
- Basic: userId (ref to User), vendorId (ref to Vendor)
- Role: role (manager/staff/delivery)
- Permissions: permissions (array of strings)
- Status: isActive
- Timestamps

**Description**: Staff accounts linked to vendors with configurable permissions for different roles.

---

### Appointment & Medical Models

#### Appointment.model.js

**Purpose**: Appointments with video call support

**Schema Fields**:
- Participants: patientId (ref to PatientProfile), doctorId (ref to Doctor)
- Details: date, time, status (scheduled/completed/cancelled/no-show)
- Video: videoCallEnabled, videoCallRoomId
- Chat: conversationId (ref to AppointmentConversation)
- Payment: paymentStatus, paymentId (ref to Transaction)
- Medical: reason, consultationNotes, prescriptionId (ref to Prescription)
- Timestamps

**Description**: Appointment model supporting in-person and video consultations with linked chat and payment tracking.

---

#### Prescription.model.js

**Purpose**: Digital prescriptions

**Schema Fields**:
- Details: patientId (ref to PatientProfile), doctorId (ref to Doctor)
- Medicines: medicines (array with name, dosage, frequency, duration)
- Sharing: sharedWithPharmacies (array of ref to Pharmacy)
- Payment: paymentStatus, paymentMethod, paymentId (ref to Transaction)
- Status: status (issued/accepted/rejected/fulfilled)
- Timestamps

**Description**: Digital prescription with medication details, pharmacy sharing, and payment tracking.

---

#### AppointmentConversation.model.js

**Purpose**: Chat between patient and doctor for appointments

**Schema Fields**:
- Participants: patientId, doctorId
- Linking: appointmentId (ref to Appointment)
- Status: status (active/archived)
- Timestamps

**Description**: Conversation model linking chat to specific appointments.

---

#### AppointmentMessage.model.js

**Purpose**: Messages in appointment conversations

**Schema Fields**:
- Content: conversationId (ref to AppointmentConversation), senderId, content
- Timestamps

**Description**: Individual messages in appointment chats.

---

#### HealthReading.model.js

**Purpose**: Patient health readings

**Schema Fields**:
- Patient: patientId (ref to PatientProfile)
- Readings: bloodPressure (systolic/diastolic), bloodSugar, weight, temperature, heartRate
- Timestamps: readingDate, createdAt

**Description**: Stores health metrics tracked by patients over time.

---

### Marketplace & Order Models

#### Product.model.js

**Purpose**: Vendor products with inventory

**Schema Fields**:
- Basic: vendorId (ref to Vendor), name, category, description
- Details: manufacturer, brand, expiryDate, prescriptionRequired
- Inventory: stock, unit, unitPrice, images (array)
- Status: status (active/inactive), isDeleted
- Timestamps: createdAt, updatedAt, deletedAt

**Description**: Product catalog with inventory management, expiry tracking, and prescription requirements.

---

#### Order.model.js

**Purpose**: Unified orders with sub-orders

**Schema Fields**:
- Customer: userId (ref to User), patientId (ref to PatientProfile)
- Details: status, totalAmount, deliveryAddress
- Sub-orders: subOrders (array with vendorId, items, status)
- Payment: paymentStatus, paymentId (ref to Transaction)
- Timestamps

**Description**: Master order model supporting multi-vendor orders with individual sub-order tracking.

---

#### MedicineOrder.model.js

**Purpose**: Legacy pharmacy orders

**Schema Fields**:
- Customer: userId, patientId
- Pharmacy: pharmacyId (ref to Pharmacy)
- Items: items (array with medicine details)
- Details: totalAmount, status, deliveryAddress
- Payment: paymentStatus, paymentId
- Timestamps

**Description**: Legacy order model for pharmacy-specific orders.

---

#### LabBooking.model.js

**Purpose**: Laboratory test bookings

**Schema Fields**:
- Customer: userId, patientId
- Laboratory: laboratoryId (ref to Laboratory)
- Tests: tests (array of ref to LabTest)
- Details: bookingDate, timeSlot, status, homeCollection
- Payment: totalAmount, paymentStatus, paymentId
- Timestamps

**Description**: Bookings for laboratory tests with home collection option.

---

#### LabTest.model.js

**Purpose**: Individual lab tests offered by vendors

**Schema Fields**:
- Basic: vendorId (ref to Vendor), name, category, description
- Details: sampleType, preparationInstructions, normalRange
- Pricing: price, discountedPrice
- Status: status (active/inactive)
- Timestamps

**Description**: Catalog of individual lab tests with pricing and preparation instructions.

---

#### LabPackage.model.js

**Purpose**: Bundled lab test packages

**Schema Fields**:
- Basic: vendorId (ref to Vendor), name, description
- Tests: tests (array of ref to LabTest)
- Pricing: price, discountedPrice
- Status: status (active/inactive)
- Timestamps

**Description**: Bundled test packages for discounted pricing.

---

#### Cart.model.js

**Purpose**: Shopping cart for marketplace

**Schema Fields**:
- Customer: userId (ref to User)
- Items: items (array with productId, quantity, vendorId)
- Timestamps

**Description**: Shopping cart supporting multi-vendor items.

---

#### Slot.model.js

**Purpose**: Time slots for lab visits/home collection

**Schema Fields**:
- Vendor: vendorId (ref to Vendor)
- Date: date
- Slots: slots (array with time, available, booked)
- Timestamps

**Description**: Time slot management for lab bookings.

---

### Reviews & Transaction Models

#### Review.model.js

**Purpose**: Reviews for vendors and doctors

**Schema Fields**:
- Reviewer: userId (ref to User)
- Target: targetId, targetType (doctor/pharmacy/laboratory)
- Content: rating, comment
- Timestamps

**Description**: Review system with ratings and comments for professionals and vendors.

---

#### Transaction.model.js

**Purpose**: Payment transactions

**Schema Fields**:
- Details: userId, amount, currency, status
- Provider: provider, providerTransactionId
- Reference: referenceType, referenceId
- Timestamps

**Description**: Payment transaction tracking with provider integration.

---

#### Commission.model.js

**Purpose**: Commission rates for vendors

**Schema Fields**:
- Vendor: vendorId (ref to Vendor)
- Rates: commissionRate, platformFee
- Status: status (active/inactive)
- Timestamps

**Description**: Commission and fee configuration for vendors.

---

#### Payout.model.js

**Purpose**: Vendor payout processing

**Schema Fields**:
- Vendor: vendorId (ref to Vendor)
- Amount: amount, currency, status
- Details: bankAccount, referenceNumber
- Timestamps

**Description**: Payout requests and processing for vendors.

---

### Reports & Document Models

#### MedicalReport.model.js

**Purpose**: Uploaded medical reports with AI analysis

**Schema Fields**:
- Patient: patientId (ref to PatientProfile)
- File: fileUrl, fileName, category
- Analysis: aiAnalysis, analyzedAt
- Timestamps

**Description**: Medical report storage with AI-powered analysis integration.

---

#### AuditLog.model.js

**Purpose**: System audit trail

**Schema Fields**:
- Actor: userId, vendorId
- Action: action, entityType, entityId
- Details: newState, oldState, reason
- Timestamps

**Description**: Comprehensive audit logging for all significant system actions.

---

### Notification & Chat Models

#### Notification.model.js

**Purpose**: In-app notifications

**Schema Fields**:
- Recipient: userId (ref to User)
- Content: title, message, type
- Status: isRead, readAt
- Reference: referenceType, referenceId
- Timestamps

**Description**: Notification system with read status and reference linking.

---

#### Conversation.model.js

**Purpose**: Chatbot conversations

**Schema Fields**:
- User: userId (ref to User)
- Status: status (active/archived)
- Timestamps

**Description**: Chatbot conversation tracking.

---

#### Message.model.js

**Purpose**: Chatbot messages

**Schema Fields**:
- Content: conversationId (ref to Conversation), role (user/assistant), content
- Timestamps

**Description**: Individual messages in chatbot conversations.

---

#### ChatSession.model.js

**Purpose**: AI chat sessions with emergency detection

**Schema Fields**:
- User: userId (ref to User)
- Status: status, emergencyDetected
- Timestamps

**Description**: AI chat session tracking with emergency keyword detection.

---

#### Otp.model.js

**Purpose**: OTP for email verification

**Schema Fields**:
- User: userId (ref to User)
- OTP: code, type (email/2fa)
- Expiry: expiresAt
- Status: isUsed, usedAt
- Timestamps

**Description**: One-time password management for email verification and 2FA.

---

## Controllers

### Authentication & User Management

#### Auth.controller.js

**Purpose**: User authentication and registration

**Exported Functions**:
- `register()` - User registration with document upload
- `login()` - User login with 2FA support
- `getMe()` - Get current user profile
- `getPendingUsers()` - Get pending approval requests (admin)
- `approveUser()` - Approve user registration (admin)
- `rejectUser()` - Reject user registration (admin)

**Libraries**: Models (User, Doctor, Pharmacy, Laboratory, Vendor), bcrypt, cloudinary

---

#### AuthRefresh.controller.js

**Purpose**: Token refresh and logout

**Exported Functions**:
- `refreshTokenController()` - Refresh access token using refresh token
- `logoutController()` - Clear refresh token cookie

**Libraries**: User model, JWT utilities

---

#### AccountSecurity.controller.js

**Purpose**: Account security features

**Exported Functions**:
- `forgotPassword()` - Send password reset link via email
- `resetPassword()` - Reset password using token
- `changePassword()` - Change password (logged in user)
- `startEnableTwoFactor()` - Start 2FA enable process
- `confirmEnableTwoFactor()` - Confirm 2FA enable with code
- `disableTwoFactor()` - Disable 2FA
- `verifyTwoFactorLogin()` - Verify 2FA during login

**Libraries**: User model, speakeasy (2FA), mailService

---

#### User.controller.js

**Purpose**: User management (admin)

**Exported Functions**:
- `getAllUsers()` - Get all users (admin only)
- `getUserById()` - Get user by ID
- `updateUser()` - Update user information
- `deleteUser()` - Delete user (admin only)

**Libraries**: User model

---

### Patient Management

#### Patient.controller.js

**Purpose**: Patient profile management

**Exported Functions**:
- `createPatientProfile()` - Create new patient profile
- `getAllPatientProfiles()` - List all profiles for user
- `getPatientProfileById()` - Get profile by ID
- `getPatientProfileByUserId()` - Get profiles by user ID
- `updatePatientProfile()` - Update profile information
- `addAllergy()` - Add allergy to profile
- `removeAllergy()` - Remove allergy from profile
- `addMedicalCondition()` - Add medical condition
- `removeMedicalCondition()` - Remove medical condition
- `deletePatientProfile()` - Delete profile

**Libraries**: PatientProfile model, access utilities

---

### Doctor Management

#### Doctor.controller.js

**Purpose**: Doctor profile and availability management

**Exported Functions**:
- `registerDoctor()` - Register doctor with documents
- `createDoctorProfile()` - Create doctor profile
- `getAllDoctors()` - List all doctors
- `getDoctorById()` - Get doctor by ID
- `getDoctorByUserId()` - Get doctor by user ID
- `updateDoctorProfile()` - Update doctor profile
- `updateAvailableSlots()` - Update availability schedule
- `verifyDoctor()` - Verify doctor (admin)
- `updateDoctorRating()` - Update doctor rating
- `deleteDoctor()` - Delete doctor
- `getDoctorsBySpecialization()` - Search by specialization

**Libraries**: Doctor model, cloudinary, availability utils

---

### Appointment Management

#### Appointment.controller.js

**Purpose**: Appointment booking and management

**Exported Functions**:
- `bookAppointment()` - Book new appointment
- `getDoctorAvailability()` - Get available slots for doctor
- `getMyAppointments()` - Get user's appointments
- `getDoctorAppointments()` - Get doctor's appointments
- `getAppointment()` - Get appointment by ID
- `updateAppointmentStatus()` - Update appointment status
- `saveConsultationNotes()` - Save consultation notes (doctor)
- `getMyAvailability()` - Get my availability (doctor)
- `setMyAvailability()` - Set availability (doctor)

**Libraries**: Appointment model, availability utils, time utils

---

#### AppointmentChat.controller.js

**Purpose**: Chat functionality for appointments

**Exported Functions**:
- `sendMessage()` - Send message in appointment chat
- `getMessages()` - Get messages for appointment
- `markAsRead()` - Mark messages as read

**Libraries**: AppointmentConversation, AppointmentMessage models

---

### Prescription Management

#### Prescription.controller.js

**Purpose**: Prescription issuance and sharing

**Exported Functions**:
- `createPrescription()` - Issue prescription (doctor)
- `getProfilePrescriptions()` - Get profile prescriptions
- `getPrescription()` - Get prescription by ID
- `shareWithPharmacy()` - Share with pharmacy (patient)
- `respondToPrescription()` - Accept/reject (pharmacy)
- `setPrescriptionPaymentMethod()` - Set payment method
- `payPrescriptionOnline()` - Pay online
- `getSharedWithPharmacy()` - Get shared prescriptions (pharmacy)

**Libraries**: Prescription model, payment service

---

### Pharmacy & Laboratory

#### Pharmacy.controller.js

**Purpose**: Pharmacy profile management

**Exported Functions**:
- `createPharmacyProfile()` - Create pharmacy
- `getAllPharmacies()` - List pharmacies
- `getPharmacyById()` - Get pharmacy by ID
- `getPharmacyByUserId()` - Get by user ID
- `updatePharmacyProfile()` - Update pharmacy
- `addDeliveryArea()` - Add delivery area
- `removeDeliveryArea()` - Remove delivery area
- `verifyPharmacy()` - Verify pharmacy (admin)
- `updatePharmacyRating()` - Update rating
- `deletePharmacy()` - Delete pharmacy

**Libraries**: Pharmacy model, cloudinary

---

#### Laboratory.controller.js

**Purpose**: Laboratory profile management

**Exported Functions**:
- `createLaboratoryProfile()` - Create laboratory
- `getAllLaboratories()` - List laboratories
- `getLaboratoryById()` - Get by ID
- `getLaboratoryByUserId()` - Get by user ID
- `updateLaboratoryProfile()` - Update laboratory
- `addLabTest()` - Add lab test
- `updateLabTest()` - Update lab test
- `deleteLabTest()` - Delete lab test
- `verifyLaboratory()` - Verify (admin)
- `updateLaboratoryRating()` - Update rating
- `deleteLaboratory()` - Delete

**Libraries**: Laboratory model, LabTest model, cloudinary

---

### Vendor & Product Management

#### Vendor.controller.js

**Purpose**: Vendor registration and management

**Exported Functions**:
- `registerVendorController()` - Register vendor
- `loginVendorController()` - Login vendor
- `getVendorProfileController()` - Get profile
- `updateVendorProfileController()` - Update profile
- `approveVendorController()` - Approve (super admin)
- `rejectVendorController()` - Reject (super admin)
- `suspendVendorController()` - Suspend (super admin)
- `reactivateVendorController()` - Reactivate (super admin)
- `listVendorsController()` - List vendors (super admin)
- `getPublicVendorProfileController()` - Get public profile
- `searchApprovedVendorsController()` - Search approved vendors

**Libraries**: vendorService, auth utilities

---

#### Product.controller.js

**Purpose**: Product inventory management

**Exported Functions**:
- `createProductController()` - Create product
- `getVendorProductsController()` - Get vendor products
- `getProductByIdController()` - Get product by ID
- `updateProductController()` - Update product
- `deleteProductController()` - Delete product
- `updateStockController()` - Update stock
- `getLowStockProductsController()` - Get low stock alerts
- `getNearExpiryProductsController()` - Get near expiry
- `getOutOfStockProductsController()` - Get out of stock
- `getInventorySummaryController()` - Get inventory summary
- `getProductCategoriesController()` - Get categories

**Libraries**: productService, upload middleware

---

#### VendorStaff.controller.js

**Purpose**: Vendor staff management

**Exported Functions**:
- `addStaff()` - Add staff member
- `getStaff()` - Get staff list
- `updateStaff()` - Update staff
- `removeStaff()` - Remove staff
- `updateStaffPermissions()` - Update permissions

**Libraries**: vendorStaffService, VendorStaff model

---

### Admin Management

#### Admin.controller.js

**Purpose**: Admin operations

**Exported Functions**:
- `adminSignup()` - Admin signup with secret key
- `getAllPendingApprovals()` - Get pending approvals
- `getAllApprovedEntities()` - Get approved entities
- `getAllRejectedEntities()` - Get rejected entities
- `approveDoctor()` - Approve doctor
- `rejectDoctor()` - Reject doctor
- `approveLaboratory()` - Approve laboratory
- `rejectLaboratory()` - Reject laboratory
- `approvePharmacy()` - Approve pharmacy
- `rejectPharmacy()` - Reject pharmacy
- `getAdminDashboardStats()` - Dashboard statistics

**Libraries**: adminService, Doctor, Laboratory, Pharmacy models

---

#### AdminSuper.controller.js

**Purpose**: Super admin operations

**Exported Functions**:
- `getSystemStats()` - Get system-wide statistics
- `manageVendors()` - Vendor management
- `handlePayouts()` - Process payouts
- `systemConfig()` - System configuration

**Libraries**: Various models and services

---

### Lab Test & Booking

#### LabTest.controller.js

**Purpose**: Lab test management

**Exported Functions**:
- `createLabTest()` - Create lab test
- `getLabTests()` - Get lab tests
- `updateLabTest()` - Update lab test
- `deleteLabTest()` - Delete lab test

**Libraries**: labTestService, LabTest model

---

#### LabBooking.controller.js

**Purpose**: Lab booking management

**Exported Functions**:
- `createBooking()` - Create booking
- `getBookings()` - Get bookings
- `updateBookingStatus()` - Update status
- `cancelBooking()` - Cancel booking

**Libraries**: labBookingService, LabBooking model

---

### Payment & Orders

#### Payment.controller.js

**Purpose**: Payment processing

**Exported Functions**:
- `createPayment()` - Create payment
- `getPayment()` - Get payment details
- `handleWebhook()` - Handle payment provider webhook
- `refundPayment()` - Refund payment

**Libraries**: paymentService, Transaction model, Stripe

---

#### PharmacyOrder.controller.js

**Purpose**: Pharmacy order management

**Exported Functions**:
- `createOrder()` - Create order
- `getOrders()` - Get orders
- `updateOrderStatus()` - Update status
- `cancelOrder()` - Cancel order

**Libraries**: pharmacyOrderService, MedicineOrder model

---

### Notification System

#### Notification.controller.js

**Purpose**: Notification management

**Exported Functions**:
- `getNotifications()` - Get user notifications
- `markAsRead()` - Mark notification as read
- `markAllAsRead()` - Mark all as read
- `deleteNotification()` - Delete notification

**Libraries**: Notification model

---

### Health Readings

#### HealthReading.controller.js

**Purpose**: Health readings management

**Exported Functions**:
- `addReading()` - Add health reading
- `getReadings()` - Get health readings
- `updateReading()` - Update reading
- `deleteReading()` - Delete reading

**Libraries**: HealthReading model

---

### Reports

#### reportController.js

**Purpose**: Medical report management

**Exported Functions**:
- `uploadReport()` - Upload medical report
- `getReports()` - Get reports
- `analyzeReport()` - Analyze report with AI
- `deleteReport()` - Delete report

**Libraries**: MedicalReport model, cloudinary, geminiService

---

### Chat & AI

#### Chat.controller.js

**Purpose**: Chat functionality

**Exported Functions**:
- `createConversation()` - Create conversation
- `sendMessage()` - Send message
- `getMessages()` - Get messages

**Libraries**: Conversation, Message models

---

#### chatbotController.js

**Purpose**: AI chatbot

**Exported Functions**:
- `createSession()` - Create chat session
- `sendMessage()` - Send message to AI
- `getSessionHistory()` - Get session history

**Libraries**: geminiService, ChatSession model

---

### Dashboard

#### Dashboard.controller.js

**Purpose**: General dashboard data

**Exported Functions**:
- `getDashboardStats()` - Get dashboard statistics
- `getRecentActivity()` - Get recent activity

**Libraries**: Various models

---

#### DoctorDashboard.controller.js

**Purpose**: Doctor-specific dashboard

**Exported Functions**:
- `getDoctorStats()` - Get doctor statistics
- `getUpcomingAppointments()` - Get upcoming appointments
- `getPatientHistory()` - Get patient history

**Libraries**: doctorDashboardService, Appointment, Prescription models

---

### Reviews

#### Review.controller.js

**Purpose**: Review management

**Exported Functions**:
- `createReview()` - Create review
- `getReviews()` - Get reviews
- `updateReview()` - Update review
- `deleteReview()` - Delete review

**Libraries**: Review model

---

### Video Calls

#### VideoCall.controller.js

**Purpose**: Video call management

**Exported Functions**:
- `createRoom()` - Create video call room
- `joinRoom()` - Join video call
- `endCall()` - End call

**Libraries**: WebRTC, Appointment model

---

### Marketplace

#### PatientMarketplace.controller.js

**Purpose**: Patient marketplace operations

**Exported Functions**:
- `searchProducts()` - Search products
- `addToCart()` - Add to cart
- `getCart()` - Get cart
- `checkout()` - Checkout
- `placeOrder()` - Place order

**Libraries**: patientMarketplaceService, Cart, Order models

---

### OTP

#### otp.controller.js

**Purpose**: OTP verification

**Exported Functions**:
- `sendOtp()` - Send OTP
- `verifyOtp()` - Verify OTP

**Libraries**: Otp model, mailService

---

## Services

### vendorService.js

**Purpose**: Vendor business logic

**Exported Functions**:
- `registerVendor(vendorData, ownerData)` - Register new vendor
- `loginVendor(email, password)` - Login vendor owner
- `getVendorById(vendorId)` - Get vendor by ID
- `getVendorByOwnerId(ownerUserId)` - Get by owner user ID
- `updateVendorProfile(vendorId, updateData)` - Update profile
- `approveVendor(vendorId, adminId, reason)` - Approve vendor
- `rejectVendor(vendorId, adminId, reason)` - Reject vendor
- `suspendVendor(vendorId, adminId, reason)` - Suspend vendor
- `reactivateVendor(vendorId, adminId, reason)` - Reactivate vendor
- `listVendors(filters, page, limit)` - List vendors
- `getPublicVendorProfile(vendorId)` - Get public profile
- `searchApprovedVendors(filters, page, limit)` - Search approved vendors

**Libraries**: Models (Vendor, User, VendorStaff), auth, auditLog, validators, bcrypt

---

### productService.js

**Purpose**: Product management business logic

**Exported Functions**:
- `createProduct(vendorId, productData, creatorId)` - Create product
- `getVendorProducts(vendorId, filters, page, limit)` - Get vendor products
- `getProductById(productId, vendorId)` - Get product by ID
- `updateProduct(productId, vendorId, updateData, updaterId)` - Update product
- `deleteProduct(productId, vendorId, deleterId)` - Delete product (soft)
- `updateStock(productId, vendorId, quantityChange, updaterId)` - Update stock
- `getLowStockProducts(vendorId)` - Get low stock alerts
- `getNearExpiryProducts(vendorId)` - Get near expiry products
- `getOutOfStockProducts(vendorId)` - Get out of stock products
- `getInventorySummary(vendorId)` - Get inventory summary
- `getProductCategories(vendorId)` - Get categories

**Libraries**: Model (Product), auditLog

---

### notificationService.js

**Purpose**: Notification creation and email sending

**Exported Functions**:
- `notify(userId, options)` - Create notification and optionally email

**Libraries**: Models (Notification, User), mailService

---

### adminService.js

**Purpose**: Admin operations

**Exported Functions**:
- `getPendingApprovals()` - Get pending approvals
- `approveEntity()` - Approve entity
- `rejectEntity()` - Reject entity
- `getDashboardStats()` - Get statistics

**Libraries**: Various models

---

### appointmentChatService.js

**Purpose**: Appointment chat logic

**Exported Functions**:
- `createConversation()` - Create conversation
- `addMessage()` - Add message
- `getMessages()` - Get messages

**Libraries**: AppointmentConversation, AppointmentMessage models

---

### auditLogService.js

**Purpose**: Audit logging

**Exported Functions**:
- `createAuditLog(data)` - Create audit log entry

**Libraries**: AuditLog model

---

### chatSessionService.js

**Purpose**: Chat session management

**Exported Functions**:
- `createSession()` - Create session
- `updateSession()` - Update session
- `getSession()` - Get session

**Libraries**: ChatSession model

---

### cloudinaryService.js

**Purpose**: Cloudinary image upload

**Exported Functions**:
- `uploadImage(file)` - Upload image
- `deleteImage(publicId)` - Delete image
- `checkCloudinary()` - Check connection

**Libraries**: cloudinary

---

### dashboardService.js

**Purpose**: Dashboard data aggregation

**Exported Functions**:
- `getStats()` - Get statistics
- `getActivity()` - Get activity

**Libraries**: Various models

---

### doctorDashboardService.js

**Purpose**: Doctor dashboard data

**Exported Functions**:
- `getDoctorStats(doctorId)` - Get doctor statistics
- `getUpcomingAppointments(doctorId)` - Get upcoming appointments
- `getPatientHistory(doctorId, patientId)` - Get patient history

**Libraries**: Appointment, Prescription models

---

### geminiClient.js

**Purpose**: Gemini AI client

**Exported Functions**:
- `generateContent(prompt)` - Generate content
- `analyzeText(text)` - Analyze text

**Libraries**: @google/generative-ai

---

### geminiService.js

**Purpose**: Gemini AI integration

**Exported Functions**:
- `chat(message, history)` - Chat with AI
- `analyzeReport(reportText)` - Analyze medical report

**Libraries**: geminiClient, GEMINI_CONFIG

---

### labBookingService.js

**Purpose**: Lab booking logic

**Exported Functions**:
- `createBooking()` - Create booking
- `updateStatus()` - Update status
- `getBookings()` - Get bookings

**Libraries**: LabBooking model

---

### labTestService.js

**Purpose**: Lab test management

**Exported Functions**:
- `createTest()` - Create test
- `updateTest()` - Update test
- `deleteTest()` - Delete test
- `getTests()` - Get tests

**Libraries**: LabTest model

---

### mailService.js

**Purpose**: Email sending

**Exported Functions**:
- `sendEmail(to, subject, text)` - Send email
- `sendOtp(email, otp)` - Send OTP email
- `sendPasswordReset(email, token)` - Send password reset

**Libraries**: nodemailer

---

### patientMarketplaceService.js

**Purpose**: Patient marketplace logic

**Exported Functions**:
- `searchProducts()` - Search products
- `addToCart()` - Add to cart
- `getCart()` - Get cart
- `checkout()` - Checkout
- `placeOrder()` - Place order

**Libraries**: Cart, Order, Product models

---

### paymentService.js

**Purpose**: Payment processing

**Exported Functions**:
- `createPayment()` - Create payment
- `processPayment()` - Process payment
- `handleWebhook()` - Handle webhook
- `refund()` - Refund payment

**Libraries**: Transaction model, Stripe

---

### pharmacyOrderService.js

**Purpose**: Pharmacy order logic

**Exported Functions**:
- `createOrder()` - Create order
- `updateStatus()` - Update status
- `getOrders()` - Get orders

**Libraries**: MedicineOrder model

---

### reminderService.js

**Purpose**: Medication/appointment reminders

**Exported Functions**:
- `startReminderScheduler()` - Start scheduler
- `scheduleReminder()` - Schedule reminder
- `sendReminder()` - Send reminder

**Libraries**: node-cron, notificationService

---

### reportAnalysisService.js

**Purpose**: Report AI analysis

**Exported Functions**:
- `analyzeReport(reportText, category)` - Analyze report

**Libraries**: geminiService, reportAnalyzer

---

### reportFileAnalysis.js

**Purpose**: Report file processing

**Exported Functions**:
- `processReport(file)` - Process report file
- `extractText(file)` - Extract text from file

**Libraries**: cloudinary, OCR library

---

### vendorStaffService.js

**Purpose**: Vendor staff management

**Exported Functions**:
- `addStaff()` - Add staff
- `getStaff()` - Get staff
- `updateStaff()` - Update staff
- `removeStaff()` - Remove staff
- `updatePermissions()` - Update permissions

**Libraries**: VendorStaff model, User model

---

## Routes

### Auth.routes.js

**Purpose**: Authentication endpoints

**Routes**:
- POST `/register` - User registration
- POST `/login` - User login
- GET `/me` - Get current user
- GET `/pending-users` - Get pending users (admin)
- PUT `/approve/:id` - Approve user (admin)
- PUT `/reject/:id` - Reject user (admin)

**Middleware**: rateLimiter, upload

---

### User.routes.js

**Purpose**: User management endpoints

**Routes**:
- GET `/` - Get all users (admin)
- GET `/:id` - Get user by ID
- PUT `/:id` - Update user
- DELETE `/:id` - Delete user (admin)

**Middleware**: protect, restrictTo('admin')

---

### Admin.routes.js

**Purpose**: Admin endpoints

**Routes**:
- POST `/signup` - Admin signup
- GET `/approvals/pending` - Get pending approvals
- GET `/approvals/approved` - Get approved entities
- GET `/approvals/rejected` - Get rejected entities
- PUT `/doctors/:id/approve` - Approve doctor
- PUT `/doctors/:id/reject` - Reject doctor
- PUT `/laboratories/:id/approve` - Approve laboratory
- PUT `/laboratories/:id/reject` - Reject laboratory
- PUT `/pharmacies/:id/approve` - Approve pharmacy
- PUT `/pharmacies/:id/reject` - Reject pharmacy
- GET `/dashboard/stats` - Dashboard stats

**Middleware**: protect, restrictTo('admin', 'super_admin')

---

### Doctor.routes.js

**Purpose**: Doctor endpoints

**Routes**:
- POST `/register` - Register doctor
- POST `/profile` - Create profile
- GET `/` - Get all doctors
- GET `/:id` - Get doctor by ID
- GET `/user/:userId` - Get by user ID
- PUT `/:id` - Update profile
- PUT `/:id/slots` - Update slots
- PUT `/:id/verify` - Verify doctor (admin)
- PUT `/:id/rating` - Update rating
- DELETE `/:id` - Delete doctor
- GET `/specialization/:spec` - Get by specialization

**Middleware**: protect, upload

---

### Patient.routes.js

**Purpose**: Patient endpoints

**Routes**:
- POST `/profiles` - Create profile
- GET `/profiles` - Get all profiles
- GET `/profiles/:id` - Get profile by ID
- GET `/profiles/user/:userId` - Get by user ID
- PUT `/profiles/:id` - Update profile
- POST `/profiles/:id/allergies` - Add allergy
- DELETE `/profiles/:id/allergies/:allergy` - Remove allergy
- POST `/profiles/:id/conditions` - Add condition
- DELETE `/profiles/:id/conditions/:condition` - Remove condition
- DELETE `/profiles/:id` - Delete profile

**Middleware**: protect

---

### Appointment.routes.js

**Purpose**: Appointment endpoints

**Routes**:
- POST `/` - Book appointment
- GET `/availability/:doctorId` - Get availability
- GET `/my-appointments` - Get my appointments
- GET `/doctor/:doctorId` - Get doctor appointments
- GET `/:id` - Get appointment by ID
- PUT `/:id/status` - Update status
- PUT `/:id/notes` - Save notes
- GET `/my-availability` - Get my availability
- PUT `/my-availability` - Set my availability

**Middleware**: protect

---

### Prescription.routes.js

**Purpose**: Prescription endpoints

**Routes**:
- POST `/` - Create prescription
- GET `/profile/:profileId` - Get profile prescriptions
- GET `/:id` - Get prescription by ID
- POST `/:id/share` - Share with pharmacy
- POST `/:id/respond` - Respond to prescription
- PUT `/:id/payment-method` - Set payment method
- POST `/:id/pay` - Pay online
- GET `/pharmacy/:pharmacyId` - Get shared prescriptions

**Middleware**: protect

---

### Pharmacy.routes.js

**Purpose**: Pharmacy endpoints

**Routes**:
- POST `/` - Create pharmacy
- GET `/` - Get all pharmacies
- GET `/:id` - Get by ID
- GET `/user/:userId` - Get by user ID
- PUT `/:id` - Update pharmacy
- POST `/:id/delivery-areas` - Add delivery area
- DELETE `/:id/delivery-areas/:area` - Remove delivery area
- PUT `/:id/verify` - Verify pharmacy (admin)
- PUT `/:id/rating` - Update rating
- DELETE `/:id` - Delete pharmacy

**Middleware**: protect, upload

---

### Laboratory.routes.js

**Purpose**: Laboratory endpoints

**Routes**:
- POST `/` - Create laboratory
- GET `/` - Get all laboratories
- GET `/:id` - Get by ID
- GET `/user/:userId` - Get by user ID
- PUT `/:id` - Update laboratory
- POST `/:id/tests` - Add test
- PUT `/:id/tests/:testId` - Update test
- DELETE `/:id/tests/:testId` - Delete test
- PUT `/:id/verify` - Verify (admin)
- PUT `/:id/rating` - Update rating
- DELETE `/:id` - Delete

**Middleware**: protect, upload

---

### Vendor.routes.js

**Purpose**: Vendor endpoints

**Routes**:
- POST `/register` - Register vendor
- POST `/login` - Login vendor
- GET `/profile` - Get profile
- PUT `/profile` - Update profile
- PUT `/:id/approve` - Approve (super admin)
- PUT `/:id/reject` - Reject (super admin)
- PUT `/:id/suspend` - Suspend (super admin)
- PUT `/:id/reactivate` - Reactivate (super admin)
- GET `/` - List vendors (super admin)
- GET `/:id` - Get public profile
- GET `/search` - Search approved vendors

**Middleware**: protect, rateLimiter

---

### VendorStaff.routes.js

**Purpose**: Vendor staff endpoints

**Routes**:
- POST `/` - Add staff
- GET `/` - Get staff
- PUT `/:id` - Update staff
- DELETE `/:id` - Remove staff
- PUT `/:id/permissions` - Update permissions

**Middleware**: protect, vendor middleware

---

### Product.routes.js

**Purpose**: Product endpoints

**Routes**:
- POST `/` - Create product
- GET `/vendor/:vendorId` - Get vendor products
- GET `/:id` - Get product by ID
- PUT `/:id` - Update product
- DELETE `/:id` - Delete product
- PUT `/:id/stock` - Update stock
- GET `/vendor/:vendorId/low-stock` - Get low stock
- GET `/vendor/:vendorId/near-expiry` - Get near expiry
- GET `/vendor/:vendorId/out-of-stock` - Get out of stock
- GET `/vendor/:vendorId/summary` - Get inventory summary
- GET `/vendor/:vendorId/categories` - Get categories

**Middleware**: protect, vendor middleware, upload

---

### LabTest.routes.js

**Purpose**: Lab test endpoints

**Routes**:
- POST `/` - Create lab test
- GET `/vendor/:vendorId` - Get vendor tests
- GET `/:id` - Get test by ID
- PUT `/:id` - Update test
- DELETE `/:id` - Delete test

**Middleware**: protect, vendor middleware

---

### LabBooking.routes.js

**Purpose**: Lab booking endpoints

**Routes**:
- POST `/` - Create booking
- GET `/` - Get bookings
- PUT `/:id/status` - Update status
- DELETE `/:id` - Cancel booking

**Middleware**: protect

---

### Payment.routes.js

**Purpose**: Payment endpoints

**Routes**:
- POST `/` - Create payment
- GET `/:id` - Get payment
- POST `/webhook` - Handle webhook
- POST `/:id/refund` - Refund payment

**Middleware**: protect

---

### PharmacyOrder.routes.js

**Purpose**: Pharmacy order endpoints

**Routes**:
- POST `/` - Create order
- GET `/` - Get orders
- PUT `/:id/status` - Update status
- DELETE `/:id` - Cancel order

**Middleware**: protect

---

### Notification.routes.js

**Purpose**: Notification endpoints

**Routes**:
- GET `/` - Get notifications
- PUT `/:id/read` - Mark as read
- PUT `/read-all` - Mark all as read
- DELETE `/:id` - Delete notification

**Middleware**: protect

---

### Chat.routes.js

**Purpose**: Chat endpoints

**Routes**:
- POST `/conversations` - Create conversation
- POST `/conversations/:id/messages` - Send message
- GET `/conversations/:id/messages` - Get messages

**Middleware**: protect, chatRateLimiter

---

### VideoCall.routes.js

**Purpose**: Video call endpoints

**Routes**:
- POST `/rooms` - Create room
- POST `/rooms/:id/join` - Join room
- POST `/rooms/:id/end` - End call

**Middleware**: protect

---

### Dashboard.routes.js

**Purpose**: Dashboard endpoints

**Routes**:
- GET `/stats` - Get dashboard stats
- GET `/activity` - Get recent activity

**Middleware**: protect

---

### DoctorDashboard.routes.js

**Purpose**: Doctor dashboard endpoints

**Routes**:
- GET `/stats` - Get doctor stats
- GET `/appointments` - Get upcoming appointments
- GET `/patients/:patientId/history` - Get patient history

**Middleware**: protect, restrictTo('doctor')

---

### HealthReading.routes.js

**Purpose**: Health reading endpoints

**Routes**:
- POST `/` - Add reading
- GET `/profile/:profileId` - Get readings
- PUT `/:id` - Update reading
- DELETE `/:id` - Delete reading

**Middleware**: protect

---

### Review.routes.js

**Purpose**: Review endpoints

**Routes**:
- POST `/` - Create review
- GET `/:targetId` - Get reviews
- PUT `/:id` - Update review
- DELETE `/:id` - Delete review

**Middleware**: protect

---

### PatientMarketplace.routes.js

**Purpose**: Marketplace endpoints

**Routes**:
- GET `/search` - Search products
- POST `/cart` - Add to cart
- GET `/cart` - Get cart
- POST `/checkout` - Checkout
- POST `/orders` - Place order

**Middleware**: protect

---

### otp.routes.js

**Purpose**: OTP endpoints

**Routes**:
- POST `/send` - Send OTP
- POST `/verify` - Verify OTP

**Middleware**: otpSendLimiter, otpVerifyLimiter

---

### report.routes.js

**Purpose**: Report endpoints

**Routes**:
- POST `/upload` - Upload report
- GET `/profile/:profileId` - Get reports
- POST `/:id/analyze` - Analyze report
- DELETE `/:id` - Delete report

**Middleware**: protect, upload

---

### chatbotRoutes.js

**Purpose**: Chatbot endpoints

**Routes**:
- POST `/sessions` - Create session
- POST `/sessions/:id/messages` - Send message
- GET `/sessions/:id` - Get session history

**Middleware**: protect, sessionCreateLimiter

---

## Middleware

### Auth.middleware.js

**Purpose**: Authentication and authorization middleware

**Exported Functions**:
- `protect(req, res, next)` - Protects routes requiring login
- `protectRefresh(req, res, next)` - Protects routes with refresh token
- `restrictTo(...roles)` - Restricts access to specific roles
- `checkVerificationStatus(req, res, next)` - Checks professional account verification status

**Libraries**: Models (Doctor, Laboratory, Pharmacy, Vendor), auth utilities

**Description**: 
- Verifies JWT tokens in Authorization header or cookies
- Attaches user to request object
- Restricts route access based on user roles
- Checks verification status for professional accounts

---

### Vendor.middleware.js

**Purpose**: Vendor-specific authorization and scoping middleware

**Exported Functions**:
- `scopeByVendor(req, res, next)` - Scopes queries by vendorId
- `verifyVendorAccess(req, res, next)` - Verifies vendor ownership/staff access
- `checkVendorPermission(...requiredPermissions)` - Checks vendor staff permissions
- `checkVendorStatus(req, res, next)` - Checks if vendor is approved
- `addVendorFilter(query, vendorId)` - Helper to add vendor filter to queries

**Libraries**: Models (Vendor, VendorStaff)

**Description**:
- Ensures vendor staff can only access their vendor's data
- Checks staff permissions before allowing actions
- Validates vendor approval status

---

### profileVendorBridge.js

**Purpose**: Bridges pharmacy/laboratory profiles to vendor system

**Exported Functions**:
- `bridgeProfileToVendor(req, res, next)` - Creates/links Vendor record for verified pharmacies/labs

**Libraries**: Models (Pharmacy, Laboratory, Vendor, User)

**Description**:
- Automatically creates Vendor records when pharmacies/laboratories are verified
- Enables marketplace features for traditional pharmacy/laboratory profiles

---

### rateLimiter.js

**Purpose**: Rate limiting for various endpoints

**Exported Functions**:
- `chatRateLimiter` - Limits chat messages (30 per 10 min)
- `sessionCreateLimiter` - Limits session creation (10 per hour)
- `otpSendLimiter` - Limits OTP sending (5 per 15 min)
- `otpVerifyLimiter` - Limits OTP verification (10 per 15 min)
- `authLimiter` - Limits auth attempts (20 per 15 min)

**Libraries**: `rateLimit`, `ipKeyGenerator` from 'express-rate-limit'

**Description**:
- Prevents abuse of sensitive endpoints
- Configurable limits per endpoint type
- IP-based limiting

---

### upload.middleware.js

**Purpose**: File upload handling with Multer

**Exported Functions**:
- `uploadVendorDocuments` - Uploads license and logo
- `uploadProductImages` - Uploads product images (max 5)
- `uploadPrescription` - Uploads prescription
- `uploadReport` - Uploads medical report
- `handleUploadError(err, req, res, next)` - Error handler for uploads
- `uploadDoctorDocuments` - Uploads doctor registration documents

**Libraries**: `multer`, `path`, `fileURLToPath` from 'url'

**Description**:
- Configures Multer for different upload types
- Validates file types and sizes
- Handles upload errors gracefully

---

## Utilities

### access.js

**Purpose**: Access control utilities for patient profiles

**Exported Functions**:
- `getUserId(req)` - Extracts user ID from request
- `isAdmin(user)` - Checks if user is admin
- `authorizeProfileAccess(user, profileId, options)` - Authorizes profile access

**Libraries**: Models (PatientProfile, Doctor, Appointment)

**Description**:
- Controls who can access patient profiles
- Supports family access with consent
- Allows doctors access for appointments

---

### auth.js

**Purpose**: JWT token generation and verification

**Exported Functions**:
- `generateAccessToken(payload)` - Generates 15min access token
- `generateRefreshToken(payload)` - Generates 7-day refresh token
- `verifyAccessToken(token)` - Verifies access token
- `verifyRefreshToken(token)` - Verifies refresh token

**Libraries**: `jwt` from 'jsonwebtoken'

**Description**:
- Access tokens: 15 minute expiry
- Refresh tokens: 7 day expiry, stored in HTTP-only cookies
- Includes user ID, role, and vendor ID in payload

---

### availability.js

**Purpose**: Doctor availability/slot validation

**Exported Functions**:
- `validateSlots(input)` - Validates doctor's available slots
- `effectiveSlots(doctor)` - Returns slots or default slots

**Key Constants**: `DAYS`, `DEFAULT_SLOTS`

**Description**:
- Validates slot format and structure
- Provides default slots if none set
- Supports multiple time slots per day

---

### emergencyDetector.js

**Purpose**: Detects emergency keywords in text

**Exported Functions**:
- `isEmergency(text)` - Checks if text contains emergency keywords
- `getEmergencyNotice()` - Returns emergency contact information

**Description**:
- Scans text for emergency-related keywords
- Used in chatbot to detect urgent situations
- Provides emergency contact information

---

### httpError.js

**Purpose**: Standardized error responses

**Exported Functions**:
- `serverError(res, err, context)` - Handles 500 errors
- `clientError(res, err, status)` - Handles 4xx errors

**Description**:
- Provides consistent error response format
- Logs server errors for debugging
- Returns user-friendly error messages

---

### reportAnalyzer.js

**Purpose**: Builds Gemini prompt for medical report analysis

**Exported Functions**:
- `buildReportAnalysisPrompt(category, reportText)` - Returns formatted prompt string

**Description**:
- Formats report text for AI analysis
- Includes category-specific instructions
- Structures prompt for consistent AI responses

---

### reportCategorizer.js

**Purpose**: Categorizes medical reports by filename

**Exported Functions**:
- `categorizeReport(fileName)` - Returns category string (CBC, HbA1c, etc.)

**Description**:
- Analyzes filename to determine report type
- Supports common medical test categories
- Used for routing to appropriate AI analysis

---

### time.js

**Purpose**: Time zone utilities for Asia/Karachi

**Exported Functions**:
- `localParts(date)` - Returns weekday and time in app timezone
- `toMinutes(hhmm)` - Converts HH:MM to minutes
- `zonedDateTime(dateStr, hhmm)` - Converts local date/time to UTC
- `weekdayOf(dateStr)` - Returns weekday for calendar date

**Key Constants**: `TZ` (timezone: 'Asia/Karachi')

**Description**:
- All time operations use Asia/Karachi timezone
- Converts between local time and UTC for storage
- Handles appointment scheduling in local time

---

### validators.js

**Purpose**: Input validation utilities

**Exported Functions**:
- `validateMessage(message)` - Validates chatbot message
- `trimHistory(history, maxMessages)` - Trims message history
- `isStrongPassword(password)` - Checks password strength
- `validateVendorRegistration(data)` - Validates vendor registration
- `validateProductData(data)` - Validates product data
- `validateLabTestData(data)` - Validates lab test data
- `validateOrderData(data)` - Validates order data
- `formatValidationErrors(errors)` - Formats error messages
- `normalizePkPhone(phone)` - Normalizes Pakistani phone numbers

**Description**:
- Centralized validation logic
- Password strength requirements
- Phone number normalization for Pakistan (+92 format)
- Structured error formatting

---

## Server Setup

### server.js

**Purpose**: Express application setup and configuration

**Libraries**: express, cors, helmet, fs, cookie-parser, path

**Key Features**:
- Configures Express middleware (CORS, Helmet, body parser)
- Sets up file upload directories
- Mounts all route handlers
- Configures static file serving for public assets
- Sets up global error handler
- Trusts proxy for correct IP detection

**Route Mount Points**:
- `/api/auth` - Authentication
- `/api/chatbot/sessions` - Chatbot
- `/api/users` - User management
- `/api/doctors` - Doctors
- `/api/doctor-dashboard` - Doctor dashboard
- `/api/patients` - Patients
- `/api/profiles` - Patient profiles (alias)
- `/api/laboratories` - Laboratories
- `/api/pharmacies` - Pharmacies
- `/api/reports` - Medical reports
- `/api/admin` - Admin
- `/api/otp` - OTP
- `/api/health-readings` - Health readings
- `/api/notifications` - Notifications
- `/api/chat` - Chat
- `/api/vendors` - Vendors
- `/api/vendor-staff` - Vendor staff
- `/api/products` - Products
- `/api/pharmacy-orders` - Pharmacy orders
- `/api/dashboard` - Dashboard
- `/api/lab-tests` - Lab tests
- `/api/lab-bookings` - Lab bookings
- `/api/marketplace` - Marketplace
- `/api/appointments` - Appointments
- `/api/prescriptions` - Prescriptions
- `/api/payments` - Payments
- `/api/reviews` - Reviews
- `/api/video-calls` - Video calls

---

### index.js

**Purpose**: Application entry point

**Libraries**: http, config, server, services, socket

**Key Features**:
- Loads environment configuration
- Creates HTTP server
- Initializes Socket.io
- Starts reminder scheduler
- Checks Cloudinary connection
- Starts server on configured port

**Default Port**: 3000 (configurable via PORT environment variable)

---

## Socket Server

### socket/socketServer.js

**Purpose**: Real-time communication via Socket.io

**Features**:
- Real-time notifications
- Appointment status updates
- Chat functionality
- Video call signaling

**Events**:
- Connection/Disconnection handling
- Room-based communication
- Notification broadcasting

---

## Key Architectural Patterns

### 1. Role-Based Access Control

Multiple roles with hierarchical permissions:
- **super_admin**: Full system access
- **admin**: Approval workflow management
- **doctor**: Medical consultations
- **patient**: Health management
- **pharmacy**: Prescription fulfillment
- **laboratory**: Test processing
- **vendor_owner**: Marketplace management
- **vendor_staff**: Vendor operations

### 2. Verification Workflow

Professional accounts require admin approval:
```
pending → verified/rejected
```

### 3. Vendor System

Unified marketplace for pharmacies and laboratories:
- Status workflow: pending → approved → suspended
- Staff with role-based permissions
- Commission and payout tracking

### 4. Two-Factor Authentication

Optional email-based 2FA:
- Using speakeasy for TOTP
- QR code generation for setup
- Backup codes support

### 5. Audit Logging

Comprehensive audit trail:
- Tracks all significant actions
- Records who, what, when, why
- Stores state changes

### 6. Notification System

In-app notifications with optional email:
- Real-time via Socket.io
- Email notifications for important events
- Read status tracking

### 7. Time Zone Handling

Asia/Karachi timezone throughout:
- All appointments in local time
- UTC conversion for storage
- Consistent display across system

### 8. Prescription Sharing

Digital prescription transmission:
- Doctor issues prescription
- Patient shares with partner pharmacies
- Pharmacy accepts/rejects
- Payment processing integration

### 9. Video Consultations

Online appointments with WebRTC:
- Room-based video calls
- Appointment-linked chat
- Signaling via Socket.io

### 10. AI Integration

Gemini AI for:
- Health chatbot assistant
- Medical report analysis
- Emergency detection in chat

---

## Security Features

1. **JWT Authentication**: Access tokens (15min) + Refresh tokens (7 days)
2. **HTTP-Only Cookies**: Secure token storage
3. **Helmet.js**: Security headers
4. **Rate Limiting**: Prevents abuse of sensitive endpoints
5. **Input Validation**: Comprehensive validation on all inputs
6. **Password Hashing**: bcrypt for secure password storage
7. **File Upload Validation**: Type and size restrictions
8. **CORS Configuration**: Controlled cross-origin access
9. **Audit Logging**: Complete action trail
10. **Role-Based Authorization**: Strict access control

---

## Environment Variables

Required environment variables:
- `MONGO_URL`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_REFRESH_SECRET`: Refresh token signing secret
- `FRONTEND_URL`: Frontend application URL(s)
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name
- `CLOUDINARY_API_KEY`: Cloudinary API key
- `CLOUDINARY_API_SECRET`: Cloudinary API secret
- `GEMINI_API_KEY`: Google Gemini API key
- `EMAIL_HOST`: Email server host
- `EMAIL_USER`: Email server user
- `EMAIL_PASS`: Email server password
- `STRIPE_SECRET_KEY`: Stripe API secret (for payments)
- `ADMIN_SECRET_KEY`: Secret key for admin signup

---

## Database Schema Relationships

### User Relationships
- User → Doctor (1:1)
- User → Pharmacy (1:1)
- User → Laboratory (1:1)
- User → Vendor (1:1, for vendor_owner)
- User → VendorStaff (1:1, for vendor_staff)
- User → PatientProfile (1:N)

### Vendor Relationships
- Vendor → Product (1:N)
- Vendor → LabTest (1:N)
- Vendor → VendorStaff (1:N)
- Vendor → Commission (1:1)
- Vendor → Payout (1:N)

### Appointment Relationships
- Appointment → PatientProfile (N:1)
- Appointment → Doctor (N:1)
- Appointment → Prescription (1:1, optional)
- Appointment → AppointmentConversation (1:1, optional)
- Appointment → Transaction (1:1, optional)

### Prescription Relationships
- Prescription → PatientProfile (N:1)
- Prescription → Doctor (N:1)
- Prescription → Pharmacy (N:M, via sharedWithPharmacies)
- Prescription → Transaction (1:1, optional)

---

## API Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

---

## Error Handling

Centralized error handler in server.js:
- 404: Route not found
- 400: Client errors (validation, bad request)
- 401: Unauthorized
- 403: Forbidden
- 500: Internal server error (logged)

---

## Testing

Test file: `tests/time.test.js`

Run tests:
```bash
npm test
```

---

## Deployment Considerations

1. **Environment Variables**: Set all required environment variables
2. **Database**: Ensure MongoDB is accessible
3. **File Storage**: Configure Cloudinary or use local storage
4. **Email**: Configure SMTP settings for notifications
5. **Payments**: Set up Stripe account for payment processing
6. **Rate Limiting**: Adjust limits based on expected traffic
7. **CORS**: Update allowed origins for production
8. **Time Zone**: Ensure server time or use UTC consistently

---

## Conclusion

This backend provides a comprehensive API for a healthcare management system with features for patients, doctors, pharmacies, laboratories, and administrators. The architecture follows best practices with separation of concerns, comprehensive security measures, and scalable design patterns.

For questions or support, refer to the source code or contact the development team.

---

**Document Version**: 1.0  
**Last Updated**: December 27, 2026  
**Backend Version**: Current master branch
