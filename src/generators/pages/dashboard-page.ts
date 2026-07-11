import type { TemplateContext } from '../../utils/templates.js';

export function generateDashboardPage(context: TemplateContext): string {
  const roles = context.dashboardRoles || ['admin'];
  const useAuth = context.includeAuth;
  const useI18n = context.useI18n;
  const useCardAndTabs = context.useUI;
  // Use role-based conditionals when auth is enabled and there are specific roles
  const useRoleBasedConditionals = useAuth && context.dashboardRoles.length > 0;

  // Generate role tabs
  const roleTabs = roles
    .map((role, index) => {
      if (useRoleBasedConditionals) {
        return `  ${index > 0 ? '          ' : ''}{dashboardRoles.includes('${role}') && (
            <TabsContent
              value="${role}"
              className="space-y-6 animate-in fade-in duration-300"
            >
              ${
                useCardAndTabs
                  ? `<Card className="border-primary/20 bg-gradient-to-br from-primary/5">
                <CardHeader>
                  <CardTitle>${role.charAt(0).toUpperCase() + role.slice(1)} Dashboard</CardTitle>
                  <CardDescription>
                    Welcome to your ${role} dashboard
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    ${
                      role === 'admin'
                        ? 'Manage your application settings and view analytics.'
                        : role === 'moderator'
                          ? 'Moderate content and manage users.'
                          : `Access your ${role} dashboard and resources.`
                    }
                  </p>
                </CardContent>
              </Card>`
                  : `<div className="p-6 border rounded-lg bg-card">
                <h2 className="text-2xl font-bold mb-2">${role.charAt(0).toUpperCase() + role.slice(1)} Dashboard</h2>
                <p className="text-muted-foreground">
                  ${
                    role === 'admin'
                      ? 'Manage your application settings and view analytics.'
                      : role === 'moderator'
                        ? 'Moderate content and manage users.'
                        : `Access your ${role} dashboard and resources.`
                  }
                </p>
              </div>`
              }
            </TabsContent>
          )}`;
      } else {
        // No conditional - just render directly
        return `  ${index > 0 ? '          ' : ''}<TabsContent
              value="${role}"
              className="space-y-6 animate-in fade-in duration-300"
            >
              ${
                useCardAndTabs
                  ? `<Card className="border-primary/20 bg-gradient-to-br from-primary/5">
                <CardHeader>
                  <CardTitle>${role.charAt(0).toUpperCase() + role.slice(1)} Dashboard</CardTitle>
                  <CardDescription>
                    Welcome to your ${role} dashboard
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    ${
                      role === 'admin'
                        ? 'Manage your application settings and view analytics.'
                        : role === 'moderator'
                          ? 'Moderate content and manage users.'
                          : `Access your ${role} dashboard and resources.`
                    }
                  </p>
                </CardContent>
              </Card>`
                  : `<div className="p-6 border rounded-lg bg-card">
                <h2 className="text-2xl font-bold mb-2">${role.charAt(0).toUpperCase() + role.slice(1)} Dashboard</h2>
                <p className="text-muted-foreground">
                  ${
                    role === 'admin'
                      ? 'Manage your application settings and view analytics.'
                      : role === 'moderator'
                        ? 'Moderate content and manage users.'
                        : `Access your ${role} dashboard and resources.`
                  }
                </p>
              </div>`
              }
            </TabsContent>`;
      }
    })
    .join('\n');

  // Generate tab triggers
  const tabTriggers = roles
    .map((role, index) => {
      if (useRoleBasedConditionals) {
        return `                  ${index > 0 ? '' : '                  '}{dashboardRoles.includes('${role}') && (
                    <TabsTrigger value="${role}">
                      ${role.charAt(0).toUpperCase() + role.slice(1)}
                    </TabsTrigger>
                  )}`;
      } else {
        // No conditional - just render directly
        return `                  <TabsTrigger value="${role}">
                      ${role.charAt(0).toUpperCase() + role.slice(1)}
                    </TabsTrigger>`;
      }
    })
    .join('\n');

  // Generate getDefaultTab function
  let getDefaultTabCode: string;
  if (useRoleBasedConditionals) {
    getDefaultTabCode = `  const getDefaultTab = (): string => {
${roles.map((role, i) => `    ${i > 0 ? 'else ' : ''}if (dashboardRoles.includes('${role}')) return '${role}';`).join('\n    ')}
    return '${roles[0]}';
  };`;
  } else {
    // No auth - just return the first role
    getDefaultTabCode = `  const getDefaultTab = (): string => {
    return '${roles[0]}';
  };`;
  }

  return `import { useNavigate } from 'react-router-dom';
${useAuth ? `import { useAuth } from '@/contexts/AuthContext';` : ''}
${
  useCardAndTabs
    ? `import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';`
    : ''
}
${useI18n ? `import { useTranslation } from 'react-i18next';` : ''}
import { LayoutDashboard } from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();${useI18n ? '\n  const { t } = useTranslation();' : ''}${useAuth ? '\n  const { user, isLoading } = useAuth();' : ''}
${
  useRoleBasedConditionals
    ? `  const dashboardRoles =
    user?.roles.filter((r: string) =>
      [${roles.map((r) => `'${r}'`).join(', ')}].includes(r)
    ) ?? [];`
    : ''
}

  ${getDefaultTabCode}

  const activeTab = getDefaultTab();

  const handleTabChange = (value: string) => {
    // Handle tab change if needed
  };

${
  useAuth
    ? `  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/40 flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

`
    : ''
}  return (
    <div className="min-h-screen bg-muted/40">
      <main className="container px-4 py-8">
        ${
          useCardAndTabs
            ? `<Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          defaultValue="${roles[0]}"
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <TabsList className="h-auto w-full flex-row flex-wrap items-center justify-start gap-1 bg-muted/50 p-1 max-[420px]:flex-col max-[420px]:items-stretch">
${tabTriggers}
            </TabsList>
          </div>

${roleTabs}
        </Tabs>`
            : `<div className="space-y-6">
${roleTabs}
        </div>`
        }
      </main>
    </div>
  );
}
`;
}
