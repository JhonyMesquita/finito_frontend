import { useAuth } from '../contexts/AuthContext';
import { useLogoutMutation } from '../generated/graphql';

const Home: React.FC = () => {
  const { user, logout } = useAuth();
  const [logoutMutation, { loading }] = useLogoutMutation();

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        console.log('🔐 Fazendo logout no backend...');
        await logoutMutation({
          variables: {
            refreshToken
          }
        });
        console.log('✅ Logout realizado com sucesso no backend');
      }
    } catch (error) {
      console.error('❌ Erro no logout do backend:', error);
      // Mesmo com erro, fazer logout local
    } finally {
      // Sempre fazer logout local
      logout();
      console.log('🏠 Logout local realizado');
    }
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
        maxWidth: '600px'
      }}>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>
          Bem-vindo, {user.name}!
        </h1>
        
        <div style={{ marginBottom: '2rem' }}>
          <h2>Dados do Usuário:</h2>
          <div style={{ 
            backgroundColor: '#f8f9fa', 
            padding: '1rem', 
            borderRadius: '4px',
            marginTop: '1rem'
          }}>
            <p><strong>ID:</strong> {user.id}</p>
            <p><strong>Nome:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Status:</strong> {user.active ? 'Ativo' : 'Inativo'}</p>
          </div>
        </div>
        
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={handleLogout}
            disabled={loading}
            style={{
              padding: '0.75rem 2rem',
              backgroundColor: loading ? '#6c757d' : '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'Saindo...' : 'Logout'}
          </button>
        </div>
        
        <div style={{
          marginTop: '1rem',
          padding: '0.75rem',
          backgroundColor: '#e7f3ff',
          borderRadius: '4px',
          fontSize: '12px',
          color: '#0066cc',
          textAlign: 'center'
        }}>
          💡 Logout invalida o token no backend e limpa dados locais
        </div>
      </div>
    </div>
  );
};

export default Home;
