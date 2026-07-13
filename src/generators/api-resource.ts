export function generateApiResource(resource: string): string {
  const plural = resource.toLowerCase();

  const singular = plural.endsWith('s')
    ? plural.slice(0, -1)
    : plural;

  const typeName =
    singular.charAt(0).toUpperCase() + singular.slice(1);

  const pluralName =
    plural.charAt(0).toUpperCase() + plural.slice(1);

  return `import { apiClient } from './api';

export interface ${typeName} {
  id: string;
}

export async function getAll${pluralName}(): Promise<${typeName}[]> {
  const response = await apiClient.get<${typeName}[]>('/${plural}');
  return response.data;
}

export async function get${typeName}(id: string): Promise<${typeName}> {
  const response = await apiClient.get<${typeName}>(\`/${plural}/\${id}\`);
  return response.data;
}

export async function create${typeName}(
  data: Partial<${typeName}>
): Promise<${typeName}> {
  const response = await apiClient.post<${typeName}>('/${plural}', data);
  return response.data;
}

export async function update${typeName}(
  id: string,
  data: Partial<${typeName}>
): Promise<${typeName}> {
  const response = await apiClient.put<${typeName}>(\`/${plural}/\${id}\`, data);
  return response.data;
}

export async function delete${typeName}(id: string): Promise<void> {
  await apiClient.delete(\`/${plural}/\${id}\`);
}
`;
}