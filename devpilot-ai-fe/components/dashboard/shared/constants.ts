import { ArchitectureComponent } from "@/lib/api/architecture";

export const COMPONENT_LABELS: Record<ArchitectureComponent, string> = {
  systemArchitecture: 'System Architecture',
  apiRoutes: 'API Routes',
  databaseSchema: 'Database Schema',
  mermaidDiagrams: 'Mermaid Diagrams',
  fileStructure: 'File Structure',
  backendCode: 'Backend Code',
};

export const ALL_COMPONENTS: ArchitectureComponent[] = [
  'systemArchitecture',
  'apiRoutes',
  'databaseSchema',
  'mermaidDiagrams',
  'fileStructure',
  'backendCode',
];
