import type { TemplateContext } from '../../utils/templates.js';

export function generateNotFoundPage(context: TemplateContext): string {
  if (context.useTailwind) {
    return `import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <h1 className="text-6xl font-bold mb-4">404</h1>
        <p className="text-gray-600 mb-6">Page not found</p>
        <Link
          to="/"
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 inline-block"
        >
          Go back home
        </Link>
      </div>
    </div>
  )
}
`;
  }

  // No Tailwind: use inline styles so the page looks intentional rather
  // than unstyled, matching the convention used for the minimal App.tsx.
  return `import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p>Page not found</p>
        <Link to="/">Go back home</Link>
      </div>
    </div>
  )
}
`;
}
