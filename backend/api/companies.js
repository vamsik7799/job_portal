// In CompanyProfile.js CompanyProfileDB class
class CompanyProfileDB {
  constructor() {
    this.apiBaseUrl = 'http://localhost:5000';
  }

  // Fetch company profile from json-server
  async fetchCompanyProfile(companyId = null) {
    try {
      const url = companyId 
        ? `${this.apiBaseUrl}/companies/${companyId}`
        : `${this.apiBaseUrl}/companies/comp_001`; // Default to first company
      
      const response = await fetch(url);
      
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`Failed to fetch company profile: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching company profile:', error);
      throw error;
    }
  }

  // Save company profile to json-server
  async saveCompanyProfile(companyData, companyId = null) {
    try {
      const url = companyId 
        ? `${this.apiBaseUrl}/companies/${companyId}`
        : `${this.apiBaseUrl}/companies`;
      
      const method = companyId ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(companyData)
      });

      if (!response.ok) {
        throw new Error(`Failed to save company profile: ${response.status}`);
      }
      
      const savedData = await response.json();
      return savedData;
    } catch (error) {
      console.error('Error saving company profile:', error);
      throw error;
    }
  }

  // Delete company profile
  async deleteCompanyProfile(companyId) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/companies/${companyId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error(`Failed to delete company profile: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error('Error deleting company profile:', error);
      throw error;
    }
  }
}