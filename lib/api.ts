const BASE_URL = process.env.NEXT_PUBLIC_API_URL + "/api/v1";

// 👉 If your backend uses /api/v1, uncomment this:
// const BASE_URL = process.env.NEXT_PUBLIC_API_URL! + "/api/v1";

export interface User {
  id: string;
  email: string;
  username: string;
}

export interface Room {
  id: string;
  name: string;
  created_at: string;
}

export interface Message {
  id: string;
  message: string;
  room_id: string;
  user_id: string;
  username: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

class ApiClient {
  private getToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem("token");
    }
    return null;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
    }

    const url = `${BASE_URL}${endpoint}`;

    console.log("API CALL:", url); // 🔥 debug

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          detail: "Server error",
        }));

        throw new Error(error.detail || "Request failed");
      }

      return await response.json();
    } catch (err: any) {
      console.error("API ERROR:", err.message);
      throw new Error(err.message || "Network error");
    }
  }

  // 🔐 AUTH
  async signup(email: string, username: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, username, password }),
    });
  }

  async signin(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>("/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>("/auth/me");
  }

  // 🏠 ROOMS
  async getRooms(): Promise<Room[]> {
    return this.request<Room[]>("/rooms");
  }

  async createRoom(name: string): Promise<Room> {
    return this.request<Room>("/rooms", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  }

  async getRoom(roomId: string): Promise<Room> {
    return this.request<Room>(`/rooms/${roomId}`);
  }

  // 💬 MESSAGES
  async getMessages(roomId: string): Promise<Message[]> {
    return this.request<Message[]>(`/messages/room/${roomId}`);
  }

  async sendMessage(roomId: string, message: string): Promise<Message> {
    return this.request<Message>("/messages", {
      method: "POST",
      body: JSON.stringify({ message, room_id: roomId }),
    });
  }
}

export const api = new ApiClient();