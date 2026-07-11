import type { TemplateContext } from '../utils/templates.js';

export function generateAppTsx(context: TemplateContext): string {
  // Minimal preset - basic React
  if (!context.useRouter && !context.useQuery) {
    if (context.useTailwind) {
      return `import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to ${context.projectName}</h1>
        <p className="text-gray-600 mb-4">${context.description}</p>
        <button
          onClick={() => setCount((count) => count + 1)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Count is {count}
        </button>
      </div>
    </div>
  )
}

export default App
`;
    }

    // No Tailwind in this preset: don't emit Tailwind classNames that
    // won't resolve to anything. Use plain inline styles instead so the
    // generated app looks intentional rather than unstyled/broken.
    return `import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1>Welcome to ${context.projectName}</h1>
        <p>${context.description}</p>
        <button onClick={() => setCount((count) => count + 1)}>
          Count is {count}
        </button>
      </div>
    </div>
  )
}

export default App
`;
  }

  // With Router but without Auth
  const authImports = context.includeAuth
    ? `import { AuthProvider, useAuth } from './contexts/AuthContext'
import { NotificationProvider } from './contexts/NotificationContext'`
    : '';
  const authProvider = context.includeAuth ? `AuthProvider` : '';
  const notificationProvider = context.includeAuth ? 'NotificationProvider' : '';

  const loginPageImport = context.includeLogin ? `import LoginPage from './pages/LoginPage'` : '';
  const notFoundPageImport = context.useRouter
    ? `import NotFoundPage from './pages/NotFoundPage'`
    : '';
  const protectedRouteImport = context.includeAuth
    ? `import { ProtectedRoute } from './components/ProtectedRoute'`
    : '';

  // AppRoutes component
  let appRoutesContent: string;

  if (context.includeAuth) {
    appRoutesContent = `function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <Routes>
      ${
        context.includeLogin
          ? `<Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />`
          : ''
      }
      <Route
        path="/"
        element={
          ${context.includeAuth ? `<ProtectedRoute>` : ''}
          <AppLayout>
            <DashboardPage />
          </AppLayout>
          ${context.includeAuth ? `</ProtectedRoute>` : ''}
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}`;
  } else {
    appRoutesContent = `function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <AppLayout>
            <DashboardPage />
          </AppLayout>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}`;
  }

  return `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
${context.useQuery ? `import { QueryClient, QueryClientProvider } from '@tanstack/react-query'` : ''}
${authImports}
import { ThemeProvider } from './contexts/ThemeContext'
${context.includeLogin ? loginPageImport : ''}
import DashboardPage from './pages/DashboardPage'
${protectedRouteImport}
${notFoundPageImport}
import { AppLayout } from './components/AppLayout'
${
  context.useQuery
    ? `const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
})`
    : ''
}

${appRoutesContent}

function App() {
  return (
    ${context.useQuery ? `<QueryClientProvider client={queryClient}>` : ''}
    <BrowserRouter>
      <ThemeProvider>
        ${context.includeAuth ? `<${authProvider}>` : ''}
        ${context.includeAuth ? `<${notificationProvider}>` : ''}
        <AppRoutes />
        ${context.includeAuth ? `</${notificationProvider}>` : ''}
        ${context.includeAuth ? `</${authProvider}>` : ''}
      </ThemeProvider>
    </BrowserRouter>
    ${context.useQuery ? `</QueryClientProvider>` : ''}
  )
}

export default App
`;
}
