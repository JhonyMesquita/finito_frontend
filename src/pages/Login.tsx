import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLoginMutation } from '../generated/graphql';
import { useNavigate } from 'react-router-dom';

interface ErrorDetails {
  message: string;
  suggestion?: string;
  help?: string;
  field?: string;
}

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<ErrorDetails | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [loginMutation, { loading }] = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    try {
      const result = await loginMutation({
        variables: { loginInput: { email, password } },
      });
      
      if (result.data?.login) {
        // Login bem-sucedido
        const { accessToken, refreshToken, user } = result.data.login;
        
        // Salvar tokens
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        
        // Redirecionar para dashboard
        navigate('/dashboard');
      }
    } catch (err: any) {
      if (err.graphQLErrors && err.graphQLErrors.length > 0) {
        const errorDetails = extractErrorDetails(err.graphQLErrors);
        if (errorDetails) {
          setError(errorDetails);
        }
      } else if (err.networkError) {
        // Erro de rede - não mostrar na tela
        console.error('Erro de rede:', err.networkError);
      } else if (err instanceof Error) {
        // Verificar se é um erro GraphQL/Apollo
        if (err.message.includes('GraphQL error') || 
            err.message.includes('Email não encontrado') ||
            err.message.includes('Senha incorreta') ||
            err.message.includes('conta foi desativada')) {
          
          // Criar ErrorDetails diretamente para erros do Apollo
          let errorDetails: ErrorDetails | null = null;
          
          if (err.message.includes('Email não encontrado') || err.message.includes('User not found')) {
            errorDetails = {
              message: 'Email não encontrado',
              suggestion: 'Verifique se o email está correto ou crie uma nova conta',
              help: 'Se você não tem uma conta, clique em "Criar conta" para se cadastrar',
              field: 'email',
            };
          } else if (err.message.includes('Senha incorreta') || err.message.includes('Invalid password')) {
            errorDetails = {
              message: 'Senha incorreta',
              suggestion: 'Verifique se a tecla Caps Lock está ativada ou se você digitou a senha corretamente',
              help: 'Lembre-se que as senhas são sensíveis a maiúsculas e minúsculas',
              field: 'password',
            };
          } else if (err.message.includes('conta foi desativada') || err.message.includes('Account disabled')) {
            errorDetails = {
              message: 'Sua conta foi desativada',
              suggestion: 'Entre em contato com o suporte para reativar sua conta',
              help: 'Este problema pode ocorrer por inatividade ou violação dos termos de uso',
              field: 'email',
            };
          }
          
          if (errorDetails) {
            setError(errorDetails);
          }
        }
      }
    }
  };

  // Função para extrair detalhes de erro GraphQL
  const extractErrorDetails = (errors: readonly any[]): ErrorDetails | null => {
    if (!errors || errors.length === 0) {
      return null;
    }
    
    const error = errors[0];
    
    if (!error.message) {
      return null;
    }
    
    const message = error.message;
    
    // Mapear mensagens para ErrorDetails
    if (message.includes('Email não encontrado') || message.includes('User not found')) {
      return {
        message: 'Email não encontrado',
        suggestion: 'Verifique se o email está correto ou crie uma nova conta',
        help: 'Se você não tem uma conta, clique em "Criar conta" para se cadastrar',
        field: 'email',
      };
    }
    
    if (message.includes('Senha incorreta') || message.includes('Invalid password')) {
      return {
        message: 'Senha incorreta',
        suggestion: 'Verifique se a tecla Caps Lock está ativada ou se você digitou a senha corretamente',
        help: 'Lembre-se que as senhas são sensíveis a maiúsculas e minúsculas',
        field: 'password',
      };
    }
    
    if (message.includes('conta foi desativada') || message.includes('Account disabled')) {
      return {
        message: 'Sua conta foi desativada',
        suggestion: 'Entre em contato com o suporte para reativar sua conta',
        help: 'Este problema pode ocorrer por inatividade ou violação dos termos de uso',
        field: 'email',
      };
    }
    
    if (message === 'Erro interno no sistema de autenticação') {
      return {
        message: 'Erro interno no sistema',
        suggestion: 'Tente novamente em alguns instantes',
        help: 'Se o problema persistir, entre em contato com o suporte técnico',
        field: 'system',
      };
    }
    
    // Para qualquer outra mensagem, retornar uma versão genérica
    return {
      message: message,
      suggestion: 'Verifique suas credenciais e tente novamente',
    };
  };

  // Função para extrair detalhes de erro GraphQL do catch
  const extractGraphQLErrorDetails = (errors: readonly any[]): ErrorDetails | null => {
    if (!errors || errors.length === 0) {
      return null;
    }
    
    const error = errors[0];
    
    if (!error.message) {
      return null;
    }
    
    const message = error.message;
    
    // Mapear mensagens para ErrorDetails
    if (message.includes('Email não encontrado') || message.includes('User not found')) {
      return {
        message: 'Email não encontrado',
        suggestion: 'Verifique se o email está correto ou crie uma nova conta',
        help: 'Se você não tem uma conta, clique em "Criar conta" para se cadastrar',
        field: 'email',
      };
    }
    
    if (message.includes('Senha incorreta') || message.includes('Invalid password')) {
      return {
        message: 'Senha incorreta',
        suggestion: 'Verifique se a tecla Caps Lock está ativada ou se você digitou a senha corretamente',
        help: 'Lembre-se que as senhas são sensíveis a maiúsculas e minúsculas',
        field: 'password',
      };
    }
    
    if (message.includes('conta foi desativada') || message.includes('Account disabled')) {
      return {
        message: 'Sua conta foi desativada',
        suggestion: 'Entre em contato com o suporte para reativar sua conta',
        help: 'Este problema pode ocorrer por inatividade ou violação dos termos de uso',
        field: 'email',
      };
    }
    
    if (message === 'Erro interno no sistema de autenticação') {
      return {
        message: 'Erro interno no sistema',
        suggestion: 'Tente novamente em alguns instantes',
        help: 'Se o problema persistir, entre em contato com o suporte técnico',
        field: 'system',
      };
    }
    
    // Para qualquer outra mensagem, retornar uma versão genérica
    return {
      message: message,
      suggestion: 'Verifique suas credenciais e tente novamente',
    };
  };

  // Função para destacar o campo com erro
  const getFieldStyle = (fieldName: string) => {
    if (error?.field === fieldName) {
      return {
        border: '2px solid #dc3545',
        backgroundColor: '#fff5f5',
      };
    }
    return {};
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '450px'
      }}>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#333' }}>
          Login
        </h1>
        
        {/* Exibição de Erro Melhorada */}
        {error && (
          <div style={{
            backgroundColor: '#f8d7da',
            border: '1px solid #f5c6cb',
            color: '#721c24',
            padding: '1rem',
            borderRadius: '6px',
            marginBottom: '1.5rem',
            fontSize: '14px'
          }}>
            {/* Mensagem Principal */}
            <div style={{
              fontWeight: 'bold',
              marginBottom: error.suggestion ? '0.5rem' : '0',
              fontSize: '16px'
            }}>
              {error.message.includes('Erro interno no sistema') ? '⚠️' : '❌'} {error.message}
            </div>
            
            {/* Sugestão */}
            {error.suggestion && (
              <div style={{
                marginBottom: error.help ? '0.5rem' : '0',
                color: '#856404',
                backgroundColor: '#fff3cd',
                padding: '0.5rem',
                borderRadius: '4px',
                border: '1px solid #ffeaa7'
              }}>
                💡 {error.suggestion}
              </div>
            )}
            
            {/* Ajuda Adicional */}
            {error.help && (
              <div style={{
                color: '#0c5460',
                backgroundColor: '#d1ecf1',
                padding: '0.5rem',
                borderRadius: '4px',
                border: '1px solid #bee5eb',
                fontSize: '13px'
              }}>
                ℹ️ {error.help}
              </div>
            )}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="email" style={{ 
              display: 'block', 
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: error?.field === 'email' ? '#dc3545' : '#333'
            }}>
              Email:
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                opacity: loading ? 0.6 : 1,
                transition: 'all 0.2s ease',
                ...getFieldStyle('email')
              }}
            />
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="password" style={{ 
              display: 'block', 
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: error?.field === 'password' ? '#dc3545' : '#333'
            }}>
              Senha:
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                opacity: loading ? 0.6 : 1,
                transition: 'all 0.2s ease',
                ...getFieldStyle('password')
              }}
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: loading ? '#6c757d' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              transition: 'all 0.2s ease',
              fontWeight: '500'
            }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        
        {/* Informações de Ajuda */}
        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          backgroundColor: '#f8f9fa',
          borderRadius: '6px',
          fontSize: '13px',
          color: '#666',
          textAlign: 'center',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ marginBottom: '0.5rem' }}>
            💡 <strong>Dicas para login:</strong>
          </div>
          <div style={{ fontSize: '12px', lineHeight: '1.4' }}>
            • Verifique se o email está correto<br/>
            • Certifique-se de que a tecla Caps Lock está desativada<br/>
            • Use a senha correta associada a este email<br/>
            • Se aparecer erro interno, tente novamente em alguns instantes
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
