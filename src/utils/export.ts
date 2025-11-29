import { ProjectData, serializeProject } from '@/types/project';
import { useEditorStore } from '@/store/editorStore';

/**
 * Exporta el proyecto actual como JSON para enviar al backend
 */
export const exportProjectToBackend = (): ProjectData => {
  const state = useEditorStore.getState();
  return state.exportProject();
};

/**
 * Exporta el proyecto como JSON string (para descarga o API)
 */
export const exportProjectAsJSON = (): string => {
  const project = exportProjectToBackend();
  return serializeProject(project);
};

/**
 * Envía el proyecto al backend mediante API
 */
export const sendProjectToBackend = async (
  apiEndpoint: string,
  project?: ProjectData
): Promise<Response> => {
  const projectData = project || exportProjectToBackend();
  
  const response = await fetch(apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(projectData),
  });

  return response;
};

/**
 * Carga un proyecto desde JSON (desde backend o archivo)
 */
export const loadProjectFromJSON = (json: string): ProjectData => {
  const project = JSON.parse(json) as ProjectData;
  const { loadProject } = useEditorStore.getState();
  loadProject(project);
  return project;
};

