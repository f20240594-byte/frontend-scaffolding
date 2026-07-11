import type { TemplateContext } from '../../utils/templates.js';

export function generateAppLayout(context: TemplateContext): string {
  const useAuthImport = context.includeAuth
    ? `import { useAuth } from '@/contexts/AuthContext';`
    : '';
  const authHookDeclaration = context.includeAuth ? `  const { logout, user } = useAuth();` : '';
  const handleLogoutFunction = context.includeAuth
    ? `
  const handleLogout = () => {
    logout();
    setMenuOpen(false);
  };`
    : '';
  const userDisplay = context.includeAuth
    ? `

            {/* User Info */}
            <div
              className="p-4 border-b cursor-pointer hover:bg-muted transition-colors"
              onClick={() => handleNavigate('/profile')}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="break-words font-medium leading-snug">
                    {user?.user_name || 'User'}
                  </p>
                  <p className="break-words text-sm text-muted-foreground">
                    {user?.user_phone_no}
                  </p>
                </div>
              </div>
            </div>`
    : '';
  // i18n wiring (only when the project opted into i18n).
  const logoutLabel = context.useI18n ? `{t('actions.logout')}` : 'Logout';
  const logoutSection = context.includeAuth
    ? `
            {/* Logout Section */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-background">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-destructive transition-colors hover:bg-destructive/10"
              >
                <LogOut className="h-5 w-5" />
                <span>${logoutLabel}</span>
              </button>
            </div>`
    : '';

  const i18nImport = context.useI18n
    ? `import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
`
    : '';
  const tHook = context.useI18n ? `  const { t } = useTranslation();\n` : '';
  const languageSwitcher = context.useI18n ? `\n            <LanguageSwitcher />` : '';
  const menuLabel = context.useI18n ? `{t('nav.menu')}` : 'Menu';
  const dashboardLabel = context.useI18n ? `{t('nav.dashboard')}` : 'Dashboard';
  const aboutLabel = context.useI18n ? `{t('nav.about')}` : 'About';

  return `import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
${useAuthImport}
${i18nImport}import { Menu, LogOut, LayoutDashboard, User, X, Heart, Info } from 'lucide-react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
${tHook}${authHookDeclaration}
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavigate = (path: string) => {
    navigate(path);
    setMenuOpen(false);
  };${handleLogoutFunction}

  const isActiveRoute = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Common Navbar */}
      <header className="sticky top-0 z-50 border-b bg-background">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Heart className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold">${context.projectName}</h1>
          </div>

          <div className="flex items-center gap-4">${languageSwitcher}
            <button
              onClick={() => setMenuOpen(true)}
              className="p-2 hover:bg-muted rounded-md transition-colors"
              title="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />

          {/* Sidebar */}
          <aside
            ref={menuRef}
            className="absolute right-0 top-0 flex h-full w-full max-w-full flex-col overflow-x-hidden bg-background text-foreground shadow-xl animate-in slide-in-from-right duration-300 sm:w-72 sm:max-w-72"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-3">
                <Heart className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-semibold">${context.projectName}</h2>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-2 hover:bg-muted rounded-md transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
${userDisplay}
            {/* Menu Items */}
            <nav className="flex-1 overflow-y-auto overflow-x-hidden p-4">
              <div className="mb-6">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  ${menuLabel}
                </h3>
                <button
                  onClick={() => handleNavigate('/')}
                  className={\`w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors \${
                    isActiveRoute('/')
                      ? 'bg-primary/20 text-primary'
                      : 'text-muted-foreground hover:bg-muted'
                  }\`}
                >
                  <LayoutDashboard className="h-5 w-5" />
                  <span>${dashboardLabel}</span>
                </button>
                <button
                  onClick={() => handleNavigate('/about')}
                  className={\`w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors \${
                    isActiveRoute('/about')
                      ? 'bg-primary/20 text-primary'
                      : 'text-muted-foreground hover:bg-muted'
                  }\`}
                >
                  <Info className="h-5 w-5" />
                  <span>${aboutLabel}</span>
                </button>
              </div>
            </nav>
${logoutSection}
          </aside>
        </div>
      )}

      {/* Page Content */}
      <main className="container px-4 py-8">{children}</main>
    </div>
  );
}
`;
}
