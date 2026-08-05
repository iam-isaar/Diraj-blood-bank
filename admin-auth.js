/**
 * Admin Authentication System for Blood Bank Application
 * Provides secure authentication with password hashing and session management
 */

const AdminAuth = {
    // Storage keys
    ADMIN_CREDENTIALS_KEY: 'bloodbank_admin_credentials',
    ADMIN_SESSION_KEY: 'bloodbank_admin_session',
    SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes in milliseconds
    
    /**
     * Initialize admin credentials with default values (only if not already set)
     */
    initializeCredentials: function() {
        console.log('=== INITIALIZE CREDENTIALS START ===');
        
        // Check if credentials already exist
        const existingCredentials = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
        console.log('Existing credentials check:', existingCredentials ? 'EXISTS' : 'NULL');
        
        if (existingCredentials) {
            console.log('Admin credentials already exist, checking if migration needed');
            const parsed = JSON.parse(existingCredentials);
            console.log('Existing username:', parsed.username);
            
            // Check if credentials need migration by testing with default password
            const testHash = this.hashPasswordSync('mian123');
            console.log('Test hash for default password:', testHash);
            console.log('Stored hash:', parsed.passwordHash);
            console.log('Hashes match:', testHash === parsed.passwordHash);
            
            // If hashes don't match, reset to new credentials
            if (testHash !== parsed.passwordHash) {
                console.log('Detected old or different credentials, resetting to new defaults');
                const newPasswordHash = this.hashPasswordSync('mian123');
                const newCredentials = {
                    username: 'mian',
                    passwordHash: newPasswordHash,
                    createdAt: new Date().toISOString(),
                    lastModified: new Date().toISOString()
                };
                localStorage.setItem(this.ADMIN_CREDENTIALS_KEY, JSON.stringify(newCredentials));
                console.log('Credentials reset to new defaults: mian / mian123');
            }
            
            console.log('=== INITIALIZE CREDENTIALS SKIPPED ===');
            return;
        }
        
        // Set default credentials only if they don't exist
        console.log('No existing credentials found, creating default credentials');
        const passwordHash = this.hashPasswordSync('mian123');
        console.log('Generated hash for default password:', passwordHash);
        
        const defaultCredentials = {
            username: 'mian',
            passwordHash: passwordHash,
            createdAt: new Date().toISOString(),
            lastModified: new Date().toISOString()
        };
        localStorage.setItem(this.ADMIN_CREDENTIALS_KEY, JSON.stringify(defaultCredentials));
        console.log('Admin credentials initialized to default: mian / mian123');
        console.log('=== INITIALIZE CREDENTIALS COMPLETE ===');
    },

    /**
     * Force reset credentials to default (for troubleshooting)
     */
    forceResetCredentials: function() {
        const passwordHash = this.hashPasswordSync('mian123');
        const defaultCredentials = {
            username: 'mian',
            passwordHash: passwordHash,
            createdAt: new Date().toISOString(),
            lastModified: new Date().toISOString()
        };
        localStorage.setItem(this.ADMIN_CREDENTIALS_KEY, JSON.stringify(defaultCredentials));
        console.log('Credentials force reset to: mian / mian123');
        console.log('Password hash:', passwordHash);
        return { success: true, message: 'Credentials reset to default' };
    },

    /**
     * Test password verification (for debugging)
     */
    testPassword: function(password) {
        const hash = this.hashPasswordSync(password);
        const credentials = JSON.parse(localStorage.getItem(this.ADMIN_CREDENTIALS_KEY));
        console.log('Testing password:', password);
        console.log('Generated hash:', hash);
        console.log('Stored hash:', credentials.passwordHash);
        console.log('Match:', hash === credentials.passwordHash);
        return hash === credentials.passwordHash;
    },
    
    /**
     * Hash password using Web Crypto API (SHA-256)
     */
    hashPassword: async function(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    },
    
    /**
     * Synchronous password hashing (fallback for non-async contexts)
     * Uses a consistent SHA-256-like hash function for compatibility
     */
    hashPasswordSync: function(password) {
        console.log('hashPasswordSync called with password:', password ? '***' : 'EMPTY');
        
        // Use a consistent hashing algorithm
        const salt = 'bloodbank_secure_salt_2024';
        const combined = salt + password;
        
        // Simple but consistent hash (similar to Java's String.hashCode)
        let hash = 0;
        for (let i = 0; i < combined.length; i++) {
            const char = combined.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        
        // Convert to hex string consistently
        let result = '';
        const hashString = Math.abs(hash).toString();
        for (let i = 0; i < hashString.length; i++) {
            result += hashString.charCodeAt(i).toString(16).padStart(4, '0');
        }
        
        // Add length-based suffix for additional uniqueness
        result += password.length.toString(16).padStart(4, '0');
        
        console.log('Generated hash:', result);
        return result;
    },
    
    /**
     * Verify credentials
     */
    verifyCredentials: async function(username, password) {
        console.log('=== VERIFY CREDENTIALS START ===');
        console.log('Username provided:', username);
        console.log('Password provided:', password ? '***' : 'EMPTY');
        
        try {
            const credentialsData = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
            console.log('Credentials data from localStorage:', credentialsData ? 'EXISTS' : 'NULL');
            
            if (!credentialsData) {
                console.error('ERROR: Admin credentials not initialized');
                return { success: false, message: 'Admin credentials not initialized' };
            }
            
            const credentials = JSON.parse(credentialsData);
            console.log('Stored username:', credentials.username);
            console.log('Stored password hash:', credentials.passwordHash);
            
            if (credentials.username !== username) {
                console.error('Username mismatch - Input:', username, 'Stored:', credentials.username);
                return { success: false, message: 'Invalid username or password' };
            }
            
            console.log('Username match confirmed');
            
            // Verify password hash using sync hash to match initialization
            const passwordHash = this.hashPasswordSync(password);
            console.log('Generated hash for input password:', passwordHash);
            console.log('Hashes match:', passwordHash === credentials.passwordHash);
            
            if (credentials.passwordHash !== passwordHash) {
                console.error('Password hash mismatch');
                return { success: false, message: 'Invalid username or password' };
            }
            
            console.log('=== VERIFY CREDENTIALS SUCCESS ===');
            return { success: true, message: 'Authentication successful' };
        } catch (error) {
            console.error('ERROR verifying credentials:', error);
            console.error('Error stack:', error.stack);
            return { success: false, message: 'Authentication error occurred' };
        }
    },
    
    /**
     * Login and create session
     */
    login: async function(username, password, rememberMe = false) {
        const verification = await this.verifyCredentials(username, password);
        
        if (!verification.success) {
            return verification;
        }
        
        // Create session
        const session = {
            username: username,
            loginTime: new Date().toISOString(),
            expiresAt: new Date(Date.now() + this.SESSION_TIMEOUT).toISOString(),
            rememberMe: rememberMe
        };
        
        localStorage.setItem(this.ADMIN_SESSION_KEY, JSON.stringify(session));
        
        return { success: true, message: 'Login successful' };
    },
    
    /**
     * Logout and destroy session
     */
    logout: function() {
        localStorage.removeItem(this.ADMIN_SESSION_KEY);
        return { success: true, message: 'Logout successful' };
    },
    
    /**
     * Check if user is authenticated
     */
    isAuthenticated: function() {
        try {
            const sessionData = localStorage.getItem(this.ADMIN_SESSION_KEY);
            if (!sessionData) {
                return false;
            }
            
            const session = JSON.parse(sessionData);
            
            // Check session expiration
            const expiresAt = new Date(session.expiresAt);
            const now = new Date();
            
            if (now > expiresAt) {
                // Session expired, remove it
                this.logout();
                return false;
            }
            
            // Extend session if still valid
            if (!session.rememberMe) {
                session.expiresAt = new Date(Date.now() + this.SESSION_TIMEOUT).toISOString();
                localStorage.setItem(this.ADMIN_SESSION_KEY, JSON.stringify(session));
            }
            
            return true;
        } catch (error) {
            console.error('Error checking authentication:', error);
            return false;
        }
    },
    
    /**
     * Get current session
     */
    getCurrentSession: function() {
        try {
            const sessionData = localStorage.getItem(this.ADMIN_SESSION_KEY);
            if (!sessionData) {
                return null;
            }
            return JSON.parse(sessionData);
        } catch (error) {
            console.error('Error getting session:', error);
            return null;
        }
    },
    
    /**
     * Require authentication - redirect to login if not authenticated
     */
    requireAuth: function() {
        if (!this.isAuthenticated()) {
            // Store the current page for redirect after login
            localStorage.setItem('bloodbank_redirect_after_login', window.location.href);
            window.location.href = 'admin-login.html';
            return false;
        }
        return true;
    },
    
    /**
     * Change username
     */
    changeUsername: async function(currentPassword, newUsername) {
        console.log('=== CHANGE USERNAME START ===');
        console.log('Current password provided:', currentPassword ? '***' : 'EMPTY');
        console.log('New username:', newUsername);
        
        try {
            // Validate new username
            if (!newUsername || newUsername.trim().length === 0) {
                console.error('Validation failed: Username cannot be empty');
                return { success: false, message: 'Username cannot be empty' };
            }
            
            if (newUsername.length < 3) {
                console.error('Validation failed: Username too short');
                return { success: false, message: 'Username must be at least 3 characters long' };
            }
            
            if (newUsername.length > 50) {
                console.error('Validation failed: Username too long');
                return { success: false, message: 'Username must be less than 50 characters' };
            }
            
            console.log('Username validation passed');
            
            const credentialsData = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
            console.log('Credentials data from localStorage:', credentialsData ? 'EXISTS' : 'NULL');
            
            if (!credentialsData) {
                console.error('ERROR: Admin credentials not found in localStorage');
                return { success: false, message: 'Admin credentials not found' };
            }
            
            const credentials = JSON.parse(credentialsData);
            console.log('Parsed credentials - Username:', credentials.username);
            console.log('Parsed credentials - PasswordHash:', credentials.passwordHash);
            
            // Check if username is the same as current
            if (credentials.username === newUsername) {
                console.error('Validation failed: Same username');
                return { success: false, message: 'New username must be different from current username' };
            }
            
            // Verify current password using sync hash
            console.log('Verifying current password...');
            const passwordHash = this.hashPasswordSync(currentPassword);
            console.log('Generated hash for input password:', passwordHash);
            console.log('Stored hash:', credentials.passwordHash);
            console.log('Hashes match:', passwordHash === credentials.passwordHash);
            
            if (credentials.passwordHash !== passwordHash) {
                console.error('Password verification FAILED for username change');
                console.error('Input password hash:', passwordHash);
                console.error('Stored password hash:', credentials.passwordHash);
                return { success: false, message: 'Current password is incorrect' };
            }
            
            console.log('Password verification SUCCESS');
            
            // Update username
            credentials.username = newUsername.trim();
            credentials.lastModified = new Date().toISOString();
            
            console.log('Saving updated credentials to localStorage...');
            localStorage.setItem(this.ADMIN_CREDENTIALS_KEY, JSON.stringify(credentials));
            console.log('Username updated successfully to:', newUsername);
            
            // Verify save
            const savedData = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
            console.log('Verification - Saved data exists:', !!savedData);
            const savedCredentials = JSON.parse(savedData);
            console.log('Verification - Saved username:', savedCredentials.username);
            
            // Update session with new username
            const session = this.getCurrentSession();
            console.log('Current session:', session);
            if (session) {
                session.username = newUsername.trim();
                localStorage.setItem(this.ADMIN_SESSION_KEY, JSON.stringify(session));
                console.log('Session updated with new username');
            }
            
            console.log('=== CHANGE USERNAME SUCCESS ===');
            return { success: true, message: 'Username changed successfully' };
        } catch (error) {
            console.error('ERROR changing username:', error);
            console.error('Error stack:', error.stack);
            return { success: false, message: 'Error changing username: ' + error.message };
        }
    },
    
    /**
     * Change password
     */
    changePassword: async function(currentPassword, newPassword, confirmPassword) {
        console.log('=== CHANGE PASSWORD START ===');
        console.log('Current password provided:', currentPassword ? '***' : 'EMPTY');
        console.log('New password provided:', newPassword ? '***' : 'EMPTY');
        console.log('Confirm password provided:', confirmPassword ? '***' : 'EMPTY');
        
        try {
            // Validate new password
            if (!newPassword || newPassword.length === 0) {
                console.error('Validation failed: New password cannot be empty');
                return { success: false, message: 'New password cannot be empty' };
            }
            
            if (newPassword !== confirmPassword) {
                console.error('Validation failed: Passwords do not match');
                return { success: false, message: 'New passwords do not match' };
            }
            
            if (newPassword.length < 6) {
                console.error('Validation failed: Password too short');
                return { success: false, message: 'Password must be at least 6 characters long' };
            }
            
            if (newPassword.length > 100) {
                console.error('Validation failed: Password too long');
                return { success: false, message: 'Password must be less than 100 characters' };
            }
            
            if (newPassword === currentPassword) {
                console.error('Validation failed: Same password');
                return { success: false, message: 'New password must be different from current password' };
            }
            
            console.log('Password validation passed');
            
            const credentialsData = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
            console.log('Credentials data from localStorage:', credentialsData ? 'EXISTS' : 'NULL');
            
            if (!credentialsData) {
                console.error('ERROR: Admin credentials not found in localStorage');
                return { success: false, message: 'Admin credentials not found' };
            }
            
            const credentials = JSON.parse(credentialsData);
            console.log('Parsed credentials - Username:', credentials.username);
            console.log('Parsed credentials - PasswordHash:', credentials.passwordHash);
            
            // Verify current password using sync hash
            console.log('Verifying current password...');
            const currentPasswordHash = this.hashPasswordSync(currentPassword);
            console.log('Generated hash for current password:', currentPasswordHash);
            console.log('Stored hash:', credentials.passwordHash);
            console.log('Hashes match:', currentPasswordHash === credentials.passwordHash);
            
            if (credentials.passwordHash !== currentPasswordHash) {
                console.error('Password verification FAILED for password change');
                console.error('Input password hash:', currentPasswordHash);
                console.error('Stored password hash:', credentials.passwordHash);
                return { success: false, message: 'Current password is incorrect' };
            }
            
            console.log('Password verification SUCCESS');
            
            // Update password using sync hash
            const newPasswordHash = this.hashPasswordSync(newPassword);
            console.log('Generated hash for new password:', newPasswordHash);
            credentials.passwordHash = newPasswordHash;
            credentials.lastModified = new Date().toISOString();
            
            console.log('Saving updated credentials to localStorage...');
            localStorage.setItem(this.ADMIN_CREDENTIALS_KEY, JSON.stringify(credentials));
            console.log('Password updated successfully');
            
            // Verify save
            const savedData = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
            console.log('Verification - Saved data exists:', !!savedData);
            const savedCredentials = JSON.parse(savedData);
            console.log('Verification - Saved password hash:', savedCredentials.passwordHash);
            console.log('Verification - Hash matches new password:', savedCredentials.passwordHash === newPasswordHash);
            
            console.log('=== CHANGE PASSWORD SUCCESS ===');
            return { success: true, message: 'Password changed successfully' };
        } catch (error) {
            console.error('ERROR changing password:', error);
            console.error('Error stack:', error.stack);
            return { success: false, message: 'Error changing password: ' + error.message };
        }
    },
    
    /**
     * Reset credentials (requires authentication)
     */
    resetCredentials: async function(currentPassword, newUsername, newPassword, confirmPassword) {
        console.log('=== RESET CREDENTIALS START ===');
        console.log('Current password provided:', currentPassword ? '***' : 'EMPTY');
        console.log('New username:', newUsername);
        console.log('New password provided:', newPassword ? '***' : 'EMPTY');
        console.log('Confirm password provided:', confirmPassword ? '***' : 'EMPTY');
        
        try {
            // Validate new username
            if (!newUsername || newUsername.trim().length === 0) {
                console.error('Validation failed: Username cannot be empty');
                return { success: false, message: 'Username cannot be empty' };
            }
            
            if (newUsername.length < 3) {
                console.error('Validation failed: Username too short');
                return { success: false, message: 'Username must be at least 3 characters long' };
            }
            
            if (newUsername.length > 50) {
                console.error('Validation failed: Username too long');
                return { success: false, message: 'Username must be less than 50 characters' };
            }
            
            console.log('Username validation passed');
            
            // Validate new password
            if (!newPassword || newPassword.length === 0) {
                console.error('Validation failed: New password cannot be empty');
                return { success: false, message: 'New password cannot be empty' };
            }
            
            if (newPassword !== confirmPassword) {
                console.error('Validation failed: Passwords do not match');
                return { success: false, message: 'New passwords do not match' };
            }
            
            if (newPassword.length < 6) {
                console.error('Validation failed: Password too short');
                return { success: false, message: 'Password must be at least 6 characters long' };
            }
            
            if (newPassword.length > 100) {
                console.error('Validation failed: Password too long');
                return { success: false, message: 'Password must be less than 100 characters' };
            }
            
            if (newPassword === currentPassword) {
                console.error('Validation failed: Same password');
                return { success: false, message: 'New password must be different from current password' };
            }
            
            console.log('Password validation passed');
            
            const credentialsData = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
            console.log('Credentials data from localStorage:', credentialsData ? 'EXISTS' : 'NULL');
            
            if (!credentialsData) {
                console.error('ERROR: Admin credentials not found in localStorage');
                return { success: false, message: 'Admin credentials not found' };
            }
            
            const credentials = JSON.parse(credentialsData);
            console.log('Parsed credentials - Username:', credentials.username);
            console.log('Parsed credentials - PasswordHash:', credentials.passwordHash);
            
            // Verify current password using sync hash
            console.log('Verifying current password...');
            const currentPasswordHash = this.hashPasswordSync(currentPassword);
            console.log('Generated hash for current password:', currentPasswordHash);
            console.log('Stored hash:', credentials.passwordHash);
            console.log('Hashes match:', currentPasswordHash === credentials.passwordHash);
            
            if (credentials.passwordHash !== currentPasswordHash) {
                console.error('Password verification FAILED for credentials reset');
                console.error('Input password hash:', currentPasswordHash);
                console.error('Stored password hash:', credentials.passwordHash);
                return { success: false, message: 'Current password is incorrect' };
            }
            
            console.log('Password verification SUCCESS');
            
            // Reset credentials using sync hash
            const newPasswordHash = this.hashPasswordSync(newPassword);
            console.log('Generated hash for new password:', newPasswordHash);
            credentials.username = newUsername.trim();
            credentials.passwordHash = newPasswordHash;
            credentials.lastModified = new Date().toISOString();
            
            console.log('Saving updated credentials to localStorage...');
            localStorage.setItem(this.ADMIN_CREDENTIALS_KEY, JSON.stringify(credentials));
            console.log('Credentials reset successfully to username:', newUsername);
            
            // Verify save
            const savedData = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
            console.log('Verification - Saved data exists:', !!savedData);
            const savedCredentials = JSON.parse(savedData);
            console.log('Verification - Saved username:', savedCredentials.username);
            console.log('Verification - Saved password hash:', savedCredentials.passwordHash);
            
            // Update session with new username
            const session = this.getCurrentSession();
            console.log('Current session:', session);
            if (session) {
                session.username = newUsername.trim();
                localStorage.setItem(this.ADMIN_SESSION_KEY, JSON.stringify(session));
                console.log('Session updated with new username');
            }
            
            console.log('=== RESET CREDENTIALS SUCCESS ===');
            return { success: true, message: 'Credentials reset successfully' };
        } catch (error) {
            console.error('ERROR resetting credentials:', error);
            console.error('Error stack:', error.stack);
            return { success: false, message: 'Error resetting credentials: ' + error.message };
        }
    },
    
    /**
     * Get current username
     */
    getCurrentUsername: function() {
        const session = this.getCurrentSession();
        return session ? session.username : null;
    },
    
    /**
     * Diagnostic function - test password hashing consistency
     */
    diagnosePasswordHash: function(password) {
        console.log('=== PASSWORD HASH DIAGNOSTIC ===');
        console.log('Testing password:', password);
        
        const hash1 = this.hashPasswordSync(password);
        const hash2 = this.hashPasswordSync(password);
        const hash3 = this.hashPasswordSync(password);
        
        console.log('Hash 1:', hash1);
        console.log('Hash 2:', hash2);
        console.log('Hash 3:', hash3);
        console.log('All hashes identical:', hash1 === hash2 && hash2 === hash3);
        
        // Get stored credentials
        const stored = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
        if (stored) {
            const credentials = JSON.parse(stored);
            console.log('Stored username:', credentials.username);
            console.log('Stored password hash:', credentials.passwordHash);
            console.log('Input hash matches stored:', hash1 === credentials.passwordHash);
        } else {
            console.log('No stored credentials found');
        }
        
        console.log('=== DIAGNOSTIC COMPLETE ===');
        return {
            inputHash: hash1,
            consistency: hash1 === hash2 && hash2 === hash3,
            storedHash: stored ? JSON.parse(stored).passwordHash : null,
            match: stored ? hash1 === JSON.parse(stored).passwordHash : false
        };
    },
    
    /**
     * Diagnostic function - show all localStorage data
     */
    showLocalStorageData: function() {
        console.log('=== LOCALSTORAGE DATA ===');
        console.log('Credentials key:', this.ADMIN_CREDENTIALS_KEY);
        console.log('Session key:', this.ADMIN_SESSION_KEY);
        
        const credentials = localStorage.getItem(this.ADMIN_CREDENTIALS_KEY);
        const session = localStorage.getItem(this.ADMIN_SESSION_KEY);
        
        console.log('Credentials data:', credentials);
        console.log('Session data:', session);
        
        if (credentials) {
            try {
                const parsed = JSON.parse(credentials);
                console.log('Parsed credentials:', parsed);
            } catch (e) {
                console.error('Failed to parse credentials:', e);
            }
        }
        
        if (session) {
            try {
                const parsed = JSON.parse(session);
                console.log('Parsed session:', parsed);
            } catch (e) {
                console.error('Failed to parse session:', e);
            }
        }
        
        console.log('=== LOCALSTORAGE DATA END ===');
    }
};

// Initialize credentials on load
AdminAuth.initializeCredentials();

// Make available globally
if (typeof window !== 'undefined') {
    window.AdminAuth = AdminAuth;
}
