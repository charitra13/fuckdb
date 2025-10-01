/**
 * API Service Layer for FuckDB Frontend
 * All backend API communications go through this service
 */

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-domain.com' // TODO: Update with production URL
  : 'http://localhost:8000';

// API Response Types
interface ApiResponse<T = any> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
}

interface AuthResponse {
  status: string;
  email?: string;
  data?: any;
}

interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  created_at?: string;
  role?: string;
}

interface Project {
  id: string;
  name: string;
  description?: string;
  created_at: string;
}

interface ProjectDetails {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  owner_id: string;
}

interface DictionaryVersion {
  id: string;
  project_id: string;
  mongo_id: string;
  version: number;
  name?: string;
  description?: string;
  created_at: string;
}

// HTTP Client Class
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async makeRequest<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      credentials: 'include', // Important for cookie-based auth
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API Request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // GET request
  async get<T>(endpoint: string): Promise<T> {
    return this.makeRequest<T>(endpoint, { method: 'GET' });
  }

  // POST request  
  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT request
  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<T> {
    return this.makeRequest<T>(endpoint, { method: 'DELETE' });
  }
}

// Initialize API client
const apiClient = new ApiClient(API_BASE_URL);

// Authentication API
export const authApi = {
  /**
   * Sign up a new user
   */
  async signup(email: string, password: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/signup', { email, password });
  },

  /**
   * Sign in existing user
   */
  async signin(email: string, password: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/login', { email, password });
  },

  /**
   * Sign out current user
   */
  async signout(): Promise<{ status: string; message: string }> {
    return apiClient.post('/auth/logout');
  },

  /**
   * Get current user info (from JWT token)
   */
  async getCurrentUser(): Promise<{ status: string; user: any }> {
    return apiClient.get('/api/auth/me');
  },

  /**
   * Check if user is authenticated
   */
  async checkAuth(): Promise<boolean> {
    try {
      await this.getCurrentUser();
      return true;
    } catch (error) {
      return false;
    }
  }
};

// User Profile API
export const userApi = {
  /**
   * Get detailed user profile
   */
  async getProfile(): Promise<{ status: string; profile: UserProfile }> {
    return apiClient.get('/api/user/profile');
  },

  /**
   * Update user profile (placeholder for future implementation)
   */
  async updateProfile(profileData: Partial<UserProfile>): Promise<{ status: string; profile: UserProfile }> {
    return apiClient.put('/api/user/profile', profileData);
  }
};

// Projects API
export const projectsApi = {
  /**
   * Get all projects for current user
   */
  async getProjects(): Promise<{ status: string; projects: Project[] }> {
    return apiClient.get('/projects');
  },

  /**
   * Create a new project
   */
  async createProject(name: string, description?: string): Promise<{ status: string; project: ProjectDetails }> {
    return apiClient.post('/projects', { name, description });
  },

  /**
   * Get specific project details
   */
  async getProject(projectId: string): Promise<{ status: string; project: ProjectDetails }> {
    return apiClient.get(`/projects/${encodeURIComponent(projectId)}`);
  },

  /**
   * Get project dictionary versions
   */
  async getProjectVersions(projectId: string): Promise<{ status: string; versions: DictionaryVersion[] }> {
    return apiClient.get(`/projects/${encodeURIComponent(projectId)}/versions`);
  }
};

// Schema API (keeping for backward compatibility if needed)
export const schemaApi = {
  /**
   * Get global schema
   */
  async getGlobalSchema(): Promise<any> {
    return apiClient.get('/schema');
  }
};

// Export API client instance for custom requests
export { apiClient };

// Default export with all APIs
const api = {
  auth: authApi,
  user: userApi,
  projects: projectsApi,
  schema: schemaApi,
  client: apiClient
};

// Helper function to get first name from full name
export const getFirstName = (fullName: string | null | undefined): string => {
  if (!fullName || fullName.trim() === '') return 'User';
  return fullName.split(' ')[0] || 'User';
};

export default api;
