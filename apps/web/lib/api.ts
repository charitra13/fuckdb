/**
 * API Service Layer for FuckDB Frontend
 * All backend API communications go through this service
 */

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-domain.com' // TODO: Update with production URL
  : 'http://localhost:8000';

// Error Types
export class ApiError extends Error {
  public status: number;
  public code?: string;
  public details?: any;

  constructor(message: string, status: number, code?: string, details?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const ErrorMessages = {
  NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection.',
  UNAUTHORIZED: 'You need to sign in to access this resource.',
  FORBIDDEN: 'You don\'t have permission to access this resource.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Something went wrong on our end. Please try again later.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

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
        
        // Map HTTP status codes to user-friendly messages
        let userMessage = errorData.detail || errorData.message;
        let errorCode = errorData.code;
        
        switch (response.status) {
          case 401:
            userMessage = userMessage || ErrorMessages.UNAUTHORIZED;
            errorCode = 'UNAUTHORIZED';
            break;
          case 403:
            userMessage = userMessage || ErrorMessages.FORBIDDEN;
            errorCode = 'FORBIDDEN';
            break;
          case 404:
            userMessage = userMessage || ErrorMessages.NOT_FOUND;
            errorCode = 'NOT_FOUND';
            break;
          case 400:
          case 422:
            userMessage = userMessage || ErrorMessages.VALIDATION_ERROR;
            errorCode = 'VALIDATION_ERROR';
            break;
          case 500:
          case 502:
          case 503:
            userMessage = userMessage || ErrorMessages.SERVER_ERROR;
            errorCode = 'SERVER_ERROR';
            break;
          default:
            userMessage = userMessage || ErrorMessages.UNKNOWN_ERROR;
            errorCode = 'UNKNOWN_ERROR';
        }
        
        throw new ApiError(userMessage, response.status, errorCode, errorData);
      }

      return await response.json();
    } catch (error) {
      // Handle network errors
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new ApiError(ErrorMessages.NETWORK_ERROR, 0, 'NETWORK_ERROR');
      }
      
      // Re-throw ApiError instances
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Log unexpected errors
      console.error(`API Request failed: ${endpoint}`, error);
      throw new ApiError(ErrorMessages.UNKNOWN_ERROR, 0, 'UNKNOWN_ERROR', error);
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
    return apiClient.post<AuthResponse>('/api/v1/auth/signup', { email, password });
  },

  /**
   * Sign in existing user
   */
  async signin(email: string, password: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/api/v1/auth/login', { email, password });
  },

  /**
   * Sign out current user
   */
  async signout(): Promise<{ status: string; message: string }> {
    return apiClient.post('/api/v1/auth/logout');
  },

  /**
   * Get current user info (from JWT token)
   */
  async getCurrentUser(): Promise<{ status: string; user: any }> {
    return apiClient.get('/api/v1/auth/me');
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
    return apiClient.get('/api/v1/auth/profile');
  },

  /**
   * Update user profile (placeholder for future implementation)
   */
  async updateProfile(profileData: Partial<UserProfile>): Promise<{ status: string; profile: UserProfile }> {
    return apiClient.put('/api/v1/auth/profile', profileData);
  }
};

// Projects API
export const projectsApi = {
  /**
   * Get all projects for current user
   */
  async getProjects(): Promise<{ status: string; projects: Project[] }> {
    return apiClient.get('/api/v1/projects');
  },

  /**
   * Create a new project
   */
  async createProject(name: string, description?: string): Promise<{ status: string; project: ProjectDetails }> {
    return apiClient.post('/api/v1/projects', { name, description });
  },

  /**
   * Get specific project details
   */
  async getProject(projectId: string): Promise<{ status: string; project: ProjectDetails }> {
    return apiClient.get(`/api/v1/projects/${encodeURIComponent(projectId)}`);
  },

  /**
   * Get project dictionary versions
   */
  async getProjectVersions(projectId: string): Promise<{ status: string; versions: DictionaryVersion[] }> {
    return apiClient.get(`/api/v1/versions/${encodeURIComponent(projectId)}`);
  }
};

// Dictionary Versions API
export const versionsApi = {
  /**
   * Get latest dictionary version for a project
   */
  async getLatestVersion(projectId: string): Promise<{ status: string; dictionary: any; version: any }> {
    return apiClient.get(`/api/v1/projects/${encodeURIComponent(projectId)}/versions/latest`);
  },

  /**
   * Create a new dictionary version
   */
  async createVersion(projectId: string, versionData: { name: string; description?: string }): Promise<{ status: string; dictionary: any; version: any }> {
    return apiClient.post(`/api/v1/projects/${encodeURIComponent(projectId)}/versions`, versionData);
  },

  /**
   * Update a dictionary version
   */
  async updateVersion(projectId: string, version: number, updateData: any): Promise<{ status: string }> {
    return apiClient.put(`/api/v1/projects/${encodeURIComponent(projectId)}/versions/${version}`, updateData);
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
  versions: versionsApi,
  client: apiClient
};

// Helper function to get first name from full name
export const getFirstName = (fullName: string | null | undefined): string => {
  if (!fullName || fullName.trim() === '') return 'User';
  return fullName.split(' ')[0] || 'User';
};

export default api;
