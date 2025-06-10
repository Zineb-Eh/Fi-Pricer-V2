import axios from 'axios';

const API_URL = 'http://localhost:8000';

// 定义响应数据类型
interface LoginResponse {
  access_token: string;
  token_type: string;
}

// 创建 axios 实例
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器，添加 token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器，处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 未授权，清除 token 并重定向到登录页
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 认证相关 API
export const authApi = {
  // 用户注册
  register: async (userData: { email: string; username: string; password: string }) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // 用户登录
  login: async (credentials: { username: string; password: string }) => {
    // 创建 FormData 对象
    const formData = new URLSearchParams();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    // 发送 form-urlencoded 格式的请求
    const response = await api.post<LoginResponse>('/auth/token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    const { access_token } = response.data;
    localStorage.setItem('token', access_token);
    return response.data;
  },

  // 用户登出
  logout: () => {
    localStorage.removeItem('token');
  },
};

export default api; 

export interface OptionCalculationInput {
    underlying_price: number;
    strike_price: number;
    maturity: number;
    risk_free_rate: number;
    volatility: number;
    option_type: 'call' | 'put';
    currency: string;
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
    option_type: 'call' | 'put';
}

export interface ImpliedVolatilityResult {
    implied_volatility: number;
}

export const calculateOption = async (input: OptionCalculationInput): Promise<OptionCalculationResult> => {
    try {
        const response = await api.post<OptionCalculationResult>(`/calculator/option`, input);
        return response.data;
    } catch (error: any) {
        // If backend returns detailed error, throw it for frontend to display
        if (error.response && error.response.data && error.response.data.detail) {
            throw new Error(error.response.data.detail);
        }
        throw new Error('Failed to calculate option price');
    }
};

export const calculateImpliedVolatility = async (input: ImpliedVolatilityInput): Promise<ImpliedVolatilityResult> => {
    try {
        const response = await api.post<ImpliedVolatilityResult>(`/calculator/implied-volatility`, input);
        return response.data;
    } catch (error) {
        throw new Error('Failed to calculate implied volatility');
    }
};

export interface BatchOptionInput {
    batch: any[];
    pricing_model: 'BlackScholes' | 'Binomial' | 'MonteCarlo' | 'All';
}

export const batchCalculateOption = async (input: BatchOptionInput): Promise<any> => {
    try {
        const response = await api.post(`/calculator/batch-option`, input);
        return response.data;
    } catch (error: any) {
        if (error.response && error.response.data && error.response.data.detail) {
            throw new Error(error.response.data.detail);
        }
        throw new Error('Failed to batch calculate option price');
    }
}; 