const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface LoginData {
  email: string;
  password: string;
}

interface UserProfile {
  uid: string;
  email: string;
  first_name: string;
  last_name: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  food_preference?: string;
  fitness_goal?: string;
  activity_level?: string;
  health_conditions?: string[];
  other_health_conditions?: string;
}

interface UpdateProfileData {
  first_name?: string;
  last_name?: string;
  age?: number;
  weight?: number;
  height?: number;
  gender?: string;
  food_preference?: string;
  fitness_goal?: string;
  activity_level?: string;
  health_conditions?: string[];
  other_health_conditions?: string;
  profile_image?: string;
}

class ApiClient {
  private async getAuthToken(): Promise<string | null> {
    try {
      const { auth } = await import('@/lib/firebase');
      const user = auth.currentUser;
      if (user) {
        return await user.getIdToken();
      }
    } catch (error) {
      console.error('Failed to get auth token:', error);
    }
    return null;
  }
  private async request(
    endpoint: string,
    options: RequestInit = {},
    isJson?: boolean
  ) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = await this.getAuthToken();

    const headers: HeadersInit = {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    if (!isJson) {
      headers['Content-Type'] = 'application/json';
    }

    const config: RequestInit = {
      headers,
      ...options,
    };

    try {
      const response = await fetch(url, config);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || `HTTP error! status: ${response.status}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  async loginUser(data: LoginData) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createUserProfile(data: UserProfile) {
    return this.request('/api/users/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getUserProfile(uid: string) {
    return this.request(`/api/users/${uid}`);
  }

  async updateUserProfile(uid: string, data: UpdateProfileData) {
    return this.request(`/api/users/${uid}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUserAccount(uid: string) {
    return this.request(`/api/users/${uid}`, {
      method: 'DELETE',
    });
  }

  async checkUserExists(email: string) {
    return this.request('/api/auth/check-user', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async googleSignIn(data: {
    uid: string;
    email: string;
    displayName: string;
  }) {
    return this.request('/api/auth/google-signin', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getUserSettings(uid: string) {
    return this.request(`/api/users/${uid}/settings`);
  }

  async updateUserSettings(uid: string, settings: any) {
    return this.request(`/api/users/${uid}/settings`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async getDashboardData(uid: string) {
    return this.request(`/api/users/${uid}/dashboard`);
  }

  async uploadProfileImage(uid: string, imageFile: File) {
    const formData = new FormData();
    formData.append('image_data', imageFile);

    return this.request(
      `/api/users/${uid}/profile-image`,
      {
        method: 'POST',
        body: formData,
      },
      true
    );
  }
}

export const apiClient = new ApiClient();
