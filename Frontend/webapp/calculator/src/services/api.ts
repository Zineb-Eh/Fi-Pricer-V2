import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "https://fi-pricer-v2.onrender.com";

// Define response data types
interface LoginResponse {
  access_token: string;
  token_type: string;
}

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor, add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor, handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized, clear token and redirect to login page
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth related API
export const authApi = {
  // User registration
  register: async (userData: {
    email: string;
    username: string;
    password: string;
  }) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  // User login
  login: async (credentials: { username: string; password: string }) => {
    // Create FormData object
    const formData = new URLSearchParams();
    formData.append("username", credentials.username);
    formData.append("password", credentials.password);

    // Send form-urlencoded request
    const response = await api.post<LoginResponse>("/auth/token", formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    const { access_token } = response.data;
    localStorage.setItem("token", access_token);
    return response.data;
  },

  // User logout
  logout: () => {
    localStorage.removeItem("token");
  },
};

export default api;

export interface OptionCalculationInput {
  underlying_price: number;
  strike_price: number;
  maturity: number;
  risk_free_rate: number;
  volatility: number;
  option_type: "call" | "put";
  currency: string;
  pricing_model?: string;
  steps?: number;
  nb_simulations?: number;
}

export interface OptionCalculationResult {
  price: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  rho: number;
  currency: string;
}

export interface ImpliedVolatilityInput {
  option_price: number;
  underlying_price: number;
  strike_price: number;
  maturity: number;
  risk_free_rate: number;
  option_type: "call" | "put";
}

export interface ImpliedVolatilityResult {
  implied_volatility: number;
}

export interface SimulationHistoryCreate {
  model_type: string;
  input_params: Record<string, any>;
  result: Record<string, any>;
  label?: string;
}

export interface SimulationHistoryOut {
  id: number;
  created_at: string;
  model_type: string;
  input_params: Record<string, any>;
  result: Record<string, any>;
  label?: string;
}

export const calculateOption = async (
  input: OptionCalculationInput
): Promise<OptionCalculationResult> => {
  try {
    const response = await api.post<OptionCalculationResult>(
      `/calculator/option`,
      input
    );
    return response.data;
  } catch (error: any) {
    // If backend returns detailed error, throw it for frontend to display
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to calculate option price");
  }
};

export const calculateImpliedVolatility = async (
  input: ImpliedVolatilityInput
): Promise<ImpliedVolatilityResult> => {
  try {
    const response = await api.post<ImpliedVolatilityResult>(
      `/calculator/implied-volatility`,
      input
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to calculate implied volatility");
  }
};

// Save simulation to history
export const saveSimulation = async (
  data: SimulationHistoryCreate
): Promise<SimulationHistoryOut> => {
  try {
    const response = await api.post<SimulationHistoryOut>(
      "/calculator/save-simulation",
      data
    );
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to save simulation");
  }
};

export interface BatchOptionInput {
  batch: any[];
  pricing_model: "BlackScholes" | "Binomial" | "MonteCarlo" | "All";
}

export const batchCalculateOption = async (
  input: BatchOptionInput
): Promise<any> => {
  try {
    const response = await api.post(`/calculator/batch-option`, input);
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to batch calculate option price");
  }
};

// Simulation History API
export interface SimulationHistory {
  id: number;
  created_at: string;
  model_type: string;
  input_params: {
    // Standard format
    underlying_price?: number;
    strike_price?: number;
    maturity?: number;
    risk_free_rate?: number;
    volatility?: number;
    option_type?: "call" | "put";
    currency?: string;
    // Alternative format (S, K, T, r, sigma)
    S?: string | number;
    K?: string | number;
    T?: string | number;
    r?: string | number;
    sigma?: string | number;
    // Any other fields
    [key: string]: any;
  };
  result: {
    // Standard format
    price?: number;
    delta?: number;
    gamma?: number;
    theta?: number;
    vega?: number;
    rho?: number;
    // Alternative formats for different models
    black_scholes?: {
      price?: number;
      [key: string]: any;
    };
    binomial?: {
      price?: number;
      [key: string]: any;
    };
    monte_carlo?: {
      price?: number;
      [key: string]: any;
    };
    // Any other fields
    [key: string]: any;
  };
  label?: string;
}

export const getSimulationHistory = async (): Promise<SimulationHistory[]> => {
  try {
    const response = await api.get<SimulationHistory[]>(
      "/calculator/simulation-history"
    );
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to fetch simulation history");
  }
};

// Get all simulation history (admin only - for displaying all data)
export const getAllSimulationHistory = async (): Promise<
  SimulationHistory[]
> => {
  try {
    const response = await api.get<SimulationHistory[]>(
      "/calculator/all-simulation-history"
    );
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to fetch all simulation history");
  }
};

export const deleteSimulationHistory = async (simId: number): Promise<void> => {
  try {
    await api.delete(`/calculator/simulation-history/${simId}`);
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to delete simulation history");
  }
};

// Underlying API
export interface Underlying {
  id: number;
  isin: string;
  ticker: string;
  name: string;
  current_price: number;
  currency: string;
}

export const getUnderlyings = async (): Promise<Underlying[]> => {
  try {
    const response = await api.get<Underlying[]>("/calculator/underlyings");
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to fetch underlyings");
  }
};

export const getUnderlyingByIdentifier = async (
  identifier: string
): Promise<Underlying> => {
  try {
    const response = await api.get<Underlying>(
      `/calculator/underlying/${identifier}`
    );
    return response.data;
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to fetch underlying");
  }
};

// =======================
// Contact API
// =======================
export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export const sendContactMessage = async (
  data: ContactMessage
): Promise<void> => {
  try {
    await api.post("/contact", data);
  } catch (error: any) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error("Failed to send contact message");
  }
};
