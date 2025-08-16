import { createContext, useContext, useState, type ReactNode, useEffect } from 'react';
import type { AuthUser } from '../generated/graphql';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (user: AuthUser, tokens: AuthTokens) => void;
  logout: () => void;
  updateTokens: (tokens: AuthTokens) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  // Verificar se há dados salvos no localStorage ao inicializar
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedTokens = localStorage.getItem('tokens');
    
    if (savedUser && savedTokens) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
      } catch (error) {
        console.error('Erro ao carregar dados salvos:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('tokens');
      }
    }
  }, []);

  const login = (userData: AuthUser, authTokens: AuthTokens) => {
    setUser(userData);
    
    // Salvar no localStorage
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('tokens', JSON.stringify(authTokens));
    localStorage.setItem('accessToken', authTokens.accessToken);
    localStorage.setItem('refreshToken', authTokens.refreshToken);
  };

  const logout = () => {
    setUser(null);
    
    // Limpar localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('tokens');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  };

  const updateTokens = (newTokens: AuthTokens) => {
    localStorage.setItem('tokens', JSON.stringify(newTokens));
    localStorage.setItem('accessToken', newTokens.accessToken);
    localStorage.setItem('refreshToken', newTokens.refreshToken);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    updateTokens,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
