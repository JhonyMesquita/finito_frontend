import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';

const httpLink = createHttpLink({
  uri: 'http://localhost:3000/graphql',
});

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('accessToken');
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    }
  }
});

const errorLink = onError(({ graphQLErrors, networkError, operation }) => {
  if (graphQLErrors) {
    console.log('🔴 Erros GraphQL:', graphQLErrors);
    graphQLErrors.forEach(({ message, locations, path }) =>
      console.log(
        `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
      )
    );
  }

  if (networkError) {
    console.log('🔴 Erro de Rede:', networkError);
    console.log('❌ Verifique se o backend está rodando em http://localhost:3000');
  }

  // Log de operações para debug
  console.log('📡 Operação GraphQL:', operation.operationName);
});

// Interceptor para refresh token automático
const refreshTokenLink = setContext(async (_, { headers }) => {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');

  if (!accessToken && refreshToken) {
    try {
      // Tentar renovar o token
      const response = await fetch('http://localhost:3000/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `
            mutation RefreshToken($refreshTokenInput: RefreshTokenInput!) {
              refreshToken(refreshTokenInput: $refreshTokenInput) {
                accessToken
                refreshToken
                user { id name email active }
              }
            }
          `,
          variables: { refreshTokenInput: { refreshToken } }
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.data?.refreshToken) {
          const { accessToken: newAccessToken, refreshToken: newRefreshToken } = data.data.refreshToken;
          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          return {
            headers: {
              ...headers,
              authorization: `Bearer ${newAccessToken}`,
            }
          };
        }
      }
    } catch (error) {
      console.log('❌ Erro ao renovar token:', error);
      // Limpar tokens inválidos
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  }
  
  return {
    headers: {
      ...headers,
      authorization: accessToken ? `Bearer ${accessToken}` : "",
    }
  };
});

export const client = new ApolloClient({
  link: from([errorLink, refreshTokenLink, authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
    },
    query: {
      errorPolicy: 'all',
    },
  },
});
