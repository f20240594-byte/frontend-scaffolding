import type { TemplateContext } from '../../utils/templates.js';

export function generateLoginPage(context: TemplateContext): string {
  return `import { useState, useCallback } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

type LoginView = 'login' | 'forgot-password';

export default function LoginPage() {
  const [view, setView] = useState<LoginView>('login');

  // Login State
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, error: authError, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  // Phone validation helper (enable when wiring up the real API).
  // const validatePhone = (num: string) => /^[6-9]\\d{9}$/.test(num);

  const toggleView = useCallback(() => {
    setView(view === 'login' ? 'forgot-password' : 'login');
    clearError();
  }, [view, clearError]);

  const handleLogin = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      clearError();

      // if (!validatePhone(phone)) {
      //   return;
      // }

      if (password.length === 0) {
        return;
      }

      setIsSubmitting(true);
      try {
        await login({ phone_number: phone, password });
        navigate(from, { replace: true });
      } finally {
        setIsSubmitting(false);
      }
    },
    [phone, password, login, navigate, from, clearError]
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Login</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {import.meta.env.VITE_ENABLE_DEV_AUTH === 'true' && (
            <div className="rounded-md bg-yellow-50 p-3 text-xs text-yellow-800">
              Development auth is enabled. Sign in with the credentials from your{' '}
              <code>.env</code> (VITE_DEV_AUTH_USERNAME / VITE_DEV_AUTH_PASSWORD).
            </div>
          )}

          {(authError) && (
            <div className="text-red-500 text-sm">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Username</Label>
              <Input
                id="phone"
                type="text"
                placeholder="Enter username"
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={phone.length < 1 || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin mr-2" />
                  Login
                </>
              ) : (
                'Login'
              )}
            </Button>

            <div className="flex justify-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-primary font-medium hover:underline"
              >
                Register
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
`;
}
