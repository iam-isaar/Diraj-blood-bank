# Admin Login System - Blood Bank Application

## Overview
A secure authentication system has been added to the Blood Bank Management System to protect sensitive administrative features while preserving all existing functionality.

## Default Credentials
- **Username:** `isaar`
- **Password:** `isaar@123`

**⚠️ IMPORTANT:** Change these default credentials immediately after first login using the Account Settings page.

## Features Implemented

### 1. Secure Authentication
- **Password Hashing:** Uses Web Crypto API (SHA-256) for secure password storage
- **Session Management:** Automatic session timeout after 30 minutes of inactivity
- **Remember Me:** Option to extend session to 30 days
- **Session Security:** Complete session destruction on logout

### 2. Protected Pages
The following pages now require authentication:
- **View Donor Records** (`view-donor-records.html`)
- **View Patient Records** (`view-patient-records.html`)
- **Account Settings** (`admin-settings.html`)

### 3. Accessible Pages (No Authentication Required)
These pages remain accessible to all users:
- **Dashboard** (`index.html`)
- **Consent Form** (`consent-form.html`)
- **Cross Match Report** (`blood bank report.html`)

### 4. Admin Login Page (`admin-login.html`)
- Modern, responsive design matching existing theme
- Username and password fields
- Show/Hide password toggle
- Remember Me checkbox
- Clear error messages for invalid login attempts
- Automatic redirect after successful login

### 5. Account Settings Page (`admin-settings.html`)
Authenticated administrators can:
- **Change Username:** Requires current password for security
- **Change Password:** Requires current password and confirmation
- **Reset Credentials:** Reset both username and password at once
- View current username and last modified timestamp

### 6. Dashboard Integration (`index.html`)
- Dynamic authentication status display
- "Admin Login" button when not authenticated
- Username display with "Settings" and "Logout" buttons when authenticated
- Real-time authentication status updates

## Security Features

### Password Storage
- Passwords are never stored in plain text
- SHA-256 hashing using Web Crypto API
- Salted hash for additional security

### Session Management
- 30-minute automatic session timeout
- Session extension on activity
- Complete session cleanup on logout
- Prevents access to protected pages after logout

### Access Control
- Automatic redirect to login page for unauthenticated users
- URL-based access protection (cannot bypass via direct URL)
- Session validation on every protected page load

## How to Use

### First Time Setup
1. Open `index.html` in your browser
2. Click "Admin Login" button in the top right
3. Enter default credentials (`admin` / `admin123`)
4. Click "Login"
5. **Immediately change your credentials** using the "Settings" button

### Changing Credentials
1. Login to the admin system
2. Click "Settings" button or go to `admin-settings.html`
3. Choose one of three options:
   - **Change Username:** Enter current password and new username
   - **Change Password:** Enter current password, new password, and confirmation
   - **Reset Credentials:** Reset both username and password at once
4. Click the respective button to save changes

### Viewing Records
1. Login to the admin system
2. Click on "View Donor Records" or "View Patient Records" from the dashboard
3. If not logged in, you will be automatically redirected to the login page

### Logging Out
1. Click the "Logout" button in the top right corner
2. Confirm logout when prompted
3. You will be redirected to the dashboard

## File Structure

### New Files Created
- `admin-auth.js` - Authentication system with password hashing and session management
- `admin-login.html` - Secure login page
- `admin-settings.html` - Account management page
- `ADMIN_SYSTEM_README.md` - This documentation file

### Modified Files
- `index.html` - Added authentication buttons and status display
- `view-donor-records.html` - Added authentication check
- `view-patient-records.html` - Added authentication check
- `blood bank report.html` - Added authentication integration

### Unchanged Files
- `consent-form.html` - No changes required (public access)
- `storage-utility.js` - No changes required (existing functionality preserved)
- `logo.jpeg` - No changes required

## Important Notes

### Preserved Functionality
✅ All existing forms, workflows, and reports remain fully functional
✅ Local record storage system unchanged
✅ Data entry forms (Consent Form, Cross Match Report) remain accessible
✅ Print and export functionality preserved
✅ No data loss or migration required

### Security Best Practices
1. **Change default credentials immediately**
2. **Use strong passwords** (minimum 6 characters, recommended 12+ with mixed characters)
3. **Log out after use** especially on shared computers
4. **Don't share credentials** with unauthorized personnel
5. **Regular password changes** recommended for enhanced security

### Browser Compatibility
- Modern browsers with Web Crypto API support (Chrome, Firefox, Edge, Safari)
- JavaScript must be enabled
- LocalStorage must be enabled

### Troubleshooting

**Cannot login:**
- Verify username and password are correct
- Check browser console for errors
- Ensure JavaScript is enabled
- Clear browser cache and try again

**Session expires frequently:**
- Check "Remember Me" checkbox during login
- Ensure browser allows LocalStorage
- Check browser privacy settings

**Locked out of account:**
- If you forget your credentials, you'll need to manually reset them:
  - Open browser developer console (F12)
  - Run: `localStorage.removeItem('bloodbank_admin_credentials')`
  - Refresh the page
  - Default credentials will be restored (`admin` / `admin123`)

## Technical Details

### Storage Keys
- `bloodbank_admin_credentials` - Encrypted admin credentials
- `bloodbank_admin_session` - Active session data
- `bloodbank_redirect_after_login` - Redirect URL after login

### Session Timeout
- Default: 30 minutes (1,800,000 milliseconds)
- Remember Me: 30 days
- Configurable in `admin-auth.js`

### Password Hashing
- Algorithm: SHA-256
- Implementation: Web Crypto API
- Fallback: Custom hash function for compatibility

## Support
For issues or questions about the admin system, please refer to the main application documentation or contact your system administrator.

---

**Version:** 1.0  
**Date:** August 2026  
**Application:** Diraj Blood Bank Management Information System v2.0
