/**
 * Local Record Storage System for Blood Bank Application
 * Provides secure local storage management for donor and patient records
 */

const BloodBankStorage = {
    // Storage keys
    DONOR_RECORDS_KEY: 'bloodbank_donor_records',
    PATIENT_RECORDS_KEY: 'bloodbank_patient_records',
    CROSSMATCH_RECORDS_KEY: 'bloodbank_crossmatch_records',
    
    /**
     * Generate a unique record ID
     */
    generateUniqueId: function() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 9);
        return `${timestamp}-${random}`.toUpperCase();
    },
    
    /**
     * Get current timestamp in ISO format
     */
    getCurrentTimestamp: function() {
        return new Date().toISOString();
    },
    
    /**
     * Get formatted date and time
     */
    getFormattedDateTime: function() {
        const now = new Date();
        return {
            date: now.toLocaleDateString('en-GB'),
            time: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
            timestamp: this.getCurrentTimestamp()
        };
    },
    
    /**
     * Get records from local storage
     */
    getRecords: function(recordType) {
        let key;
        if (recordType === 'donor') {
            key = this.DONOR_RECORDS_KEY;
        } else if (recordType === 'patient') {
            key = this.PATIENT_RECORDS_KEY;
        } else if (recordType === 'crossmatch') {
            key = this.CROSSMATCH_RECORDS_KEY;
        } else {
            key = this.PATIENT_RECORDS_KEY; // default
        }
        try {
            const records = localStorage.getItem(key);
            return records ? JSON.parse(records) : [];
        } catch (error) {
            console.error('Error reading records from storage:', error);
            return [];
        }
    },
    
    /**
     * Save records to local storage
     */
    saveRecords: function(recordType, records) {
        let key;
        if (recordType === 'donor') {
            key = this.DONOR_RECORDS_KEY;
        } else if (recordType === 'patient') {
            key = this.PATIENT_RECORDS_KEY;
        } else if (recordType === 'crossmatch') {
            key = this.CROSSMATCH_RECORDS_KEY;
        } else {
            key = this.PATIENT_RECORDS_KEY; // default
        }
        try {
            localStorage.setItem(key, JSON.stringify(records));
            return true;
        } catch (error) {
            console.error('Error saving records to storage:', error);
            return false;
        }
    },
    
    /**
     * Add a new record
     */
    addRecord: function(recordType, recordData) {
        const records = this.getRecords(recordType);
        const dateTime = this.getFormattedDateTime();
        
        // Check for duplicate based on key fields
        const isDuplicate = this.checkDuplicate(recordType, recordData, records);
        if (isDuplicate) {
            return { success: false, message: 'Duplicate record detected' };
        }
        
        const newRecord = {
            id: this.generateUniqueId(),
            ...recordData,
            metadata: {
                createdAt: dateTime.timestamp,
                createdDate: dateTime.date,
                createdTime: dateTime.time,
                operator: this.getCurrentOperator()
            }
        };
        
        records.push(newRecord);
        const saved = this.saveRecords(recordType, records);
        
        if (saved) {
            return { success: true, record: newRecord, message: 'Record saved successfully' };
        } else {
            return { success: false, message: 'Failed to save record' };
        }
    },
    
    /**
     * Check for duplicate records
     */
    checkDuplicate: function(recordType, recordData, records) {
        if (recordType === 'donor') {
            // Check duplicate by donor name, ID card, and bag number combination
            return records.some(record => 
                record.donorName === recordData.donorName &&
                record.idCard === recordData.idCard &&
                record.bagNo === recordData.bagNo &&
                record.metadata.createdDate === this.getFormattedDateTime().date
            );
        } else if (recordType === 'patient') {
            // Check duplicate by patient name, MR number, and serial number combination
            return records.some(record => 
                record.patientName === recordData.patientName &&
                record.mrNumber === recordData.mrNumber &&
                record.serialNo === recordData.serialNo &&
                record.metadata.createdDate === this.getFormattedDateTime().date
            );
        } else if (recordType === 'crossmatch') {
            // Check duplicate by patient name, MR number, serial number, and blood bag number combination
            return records.some(record => 
                record.patientName === recordData.patientName &&
                record.mrNumber === recordData.mrNumber &&
                record.serialNo === recordData.serialNo &&
                record.bloodBagNo === recordData.bloodBagNo &&
                record.metadata.createdDate === this.getFormattedDateTime().date
            );
        }
        return false;
    },
    
    /**
     * Get current operator (placeholder for future authentication)
     */
    getCurrentOperator: function() {
        return 'System User'; // Can be enhanced with authentication system
    },
    
    /**
     * Update an existing record
     */
    updateRecord: function(recordType, recordId, updatedData) {
        const records = this.getRecords(recordType);
        const index = records.findIndex(record => record.id === recordId);
        
        if (index === -1) {
            return { success: false, message: 'Record not found' };
        }
        
        records[index] = {
            ...records[index],
            ...updatedData,
            id: recordId, // Preserve original ID
            metadata: {
                ...records[index].metadata,
                updatedAt: this.getCurrentTimestamp()
            }
        };
        
        const saved = this.saveRecords(recordType, records);
        
        if (saved) {
            return { success: true, record: records[index], message: 'Record updated successfully' };
        } else {
            return { success: false, message: 'Failed to update record' };
        }
    },
    
    /**
     * Delete a record
     */
    deleteRecord: function(recordType, recordId) {
        const records = this.getRecords(recordType);
        const filteredRecords = records.filter(record => record.id !== recordId);
        
        if (filteredRecords.length === records.length) {
            return { success: false, message: 'Record not found' };
        }
        
        const saved = this.saveRecords(recordType, filteredRecords);
        
        if (saved) {
            return { success: true, message: 'Record deleted successfully' };
        } else {
            return { success: false, message: 'Failed to delete record' };
        }
    },
    
    /**
     * Search records
     */
    searchRecords: function(recordType, searchTerm) {
        const records = this.getRecords(recordType);
        const lowerSearchTerm = searchTerm.toLowerCase();
        
        return records.filter(record => {
            // Search through all string fields
            return Object.values(record).some(value => {
                if (typeof value === 'string') {
                    return value.toLowerCase().includes(lowerSearchTerm);
                }
                if (typeof value === 'object' && value !== null) {
                    return Object.values(value).some(nestedValue => 
                        typeof nestedValue === 'string' && nestedValue.toLowerCase().includes(lowerSearchTerm)
                    );
                }
                return false;
            });
        });
    },
    
    /**
     * Filter records
     */
    filterRecords: function(recordType, filters) {
        let records = this.getRecords(recordType);
        
        if (filters.bloodGroup) {
            records = records.filter(record => {
                const bloodGroup = recordType === 'donor' ? record.bloodGroup : record.recipientBloodGroup;
                return bloodGroup === filters.bloodGroup;
            });
        }
        
        if (filters.dateFrom) {
            records = records.filter(record => 
                new Date(record.metadata.createdDate) >= new Date(filters.dateFrom)
            );
        }
        
        if (filters.dateTo) {
            records = records.filter(record => 
                new Date(record.metadata.createdDate) <= new Date(filters.dateTo)
            );
        }
        
        if (filters.ageFrom) {
            records = records.filter(record => {
                const age = parseInt(record.age) || 0;
                return age >= parseInt(filters.ageFrom);
            });
        }
        
        if (filters.ageTo) {
            records = records.filter(record => {
                const age = parseInt(record.age) || 0;
                return age <= parseInt(filters.ageTo);
            });
        }
        
        if (filters.gender) {
            records = records.filter(record => record.sex === filters.gender || record.gender === filters.gender);
        }
        
        return records;
    },
    
    /**
     * Sort records
     */
    sortRecords: function(recordType, field, direction = 'asc') {
        const records = this.getRecords(recordType);
        
        return [...records].sort((a, b) => {
            let valueA, valueB;
            
            // Handle nested metadata fields
            if (field.startsWith('metadata.')) {
                const metaField = field.replace('metadata.', '');
                valueA = a.metadata[metaField];
                valueB = b.metadata[metaField];
            } else {
                valueA = a[field];
                valueB = b[field];
            }
            
            // Handle different data types
            if (valueA === undefined || valueA === null) return 1;
            if (valueB === undefined || valueB === null) return -1;
            
            if (typeof valueA === 'string' && typeof valueB === 'string') {
                return direction === 'asc' 
                    ? valueA.localeCompare(valueB) 
                    : valueB.localeCompare(valueA);
            }
            
            if (typeof valueA === 'number' && typeof valueB === 'number') {
                return direction === 'asc' ? valueA - valueB : valueB - valueA;
            }
            
            // Handle dates
            if (field.includes('Date') || field.includes('Time')) {
                const dateA = new Date(valueA);
                const dateB = new Date(valueB);
                return direction === 'asc' ? dateA - dateB : dateB - dateA;
            }
            
            return 0;
        });
    },
    
    /**
     * Export records to Excel with professional formatting
     */
    exportToExcel: function(recordType, records = null) {
        const dataToExport = records || this.getRecords(recordType);
        
        if (dataToExport.length === 0) {
            return { success: false, message: 'No records to export' };
        }
        
        // Flatten records for Excel export
        const flattenedData = dataToExport.map(record => {
            const flattened = {};
            for (const key in record) {
                if (key === 'metadata') {
                    flattened['Created Date'] = record.metadata.createdDate;
                    flattened['Created Time'] = record.metadata.createdTime;
                    flattened['Operator'] = record.metadata.operator;
                } else {
                    flattened[this.formatFieldName(key)] = record[key];
                }
            }
            return flattened;
        });
        
        // Create worksheet with proper formatting
        const ws = XLSX.utils.json_to_sheet(flattenedData);
        
        // Set column widths based on content
        const colWidths = [];
        const keys = Object.keys(flattenedData[0] || {});
        
        keys.forEach((key, index) => {
            // Calculate maximum width for this column
            let maxWidth = key.length; // Start with header width
            
            flattenedData.forEach(row => {
                const cellValue = String(row[key] || '');
                const cellWidth = cellValue.length;
                if (cellWidth > maxWidth) {
                    maxWidth = cellWidth;
                }
            });
            
            // Set width with some padding (minimum 12, maximum 50)
            const width = Math.min(Math.max(maxWidth + 2, 12), 50);
            colWidths.push({ wch: width });
        });
        
        ws['!cols'] = colWidths;
        
        // Create workbook
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, `${recordType === 'donor' ? 'Donor' : 'Patient'} Records`);
        
        // Generate filename with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const filename = `bloodbank_${recordType}_records_${timestamp}.xlsx`;
        
        // Download file
        XLSX.writeFile(wb, filename);
        
        return { success: true, message: 'Records exported successfully', filename };
    },
    
    /**
     * Format field names for better readability
     */
    formatFieldName: function(fieldName) {
        return fieldName
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .trim();
    },
    
    /**
     * Get record count
     */
    getRecordCount: function(recordType) {
        return this.getRecords(recordType).length;
    },
    
    /**
     * Clear all records (use with caution)
     */
    clearAllRecords: function(recordType) {
        let key;
        if (recordType === 'donor') {
            key = this.DONOR_RECORDS_KEY;
        } else if (recordType === 'patient') {
            key = this.PATIENT_RECORDS_KEY;
        } else if (recordType === 'crossmatch') {
            key = this.CROSSMATCH_RECORDS_KEY;
        } else {
            key = this.PATIENT_RECORDS_KEY; // default
        }
        localStorage.removeItem(key);
        return { success: true, message: 'All records cleared' };
    }
};

// Make available globally
if (typeof window !== 'undefined') {
    window.BloodBankStorage = BloodBankStorage;
}
