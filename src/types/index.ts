export interface RoadmapItem {
    id: string;
    title: string;
    description?: string;
    state: {
        id: string;
        name: string;
        type: string;
    };
    team?: {
        name: string;
    };
    assignee?: {
        name: string;
        email: string;
    };
    labels?: {
        nodes: Array<{
            id: string;
            name: string;
            color: string;
            description?: string;
        }>;
    };
    priority?: number;
    estimate?: number;
    createdAt: string;
    updatedAt: string;
    url: string;
}

export interface LinearResponse {
    data: {
        issues: {
            nodes: RoadmapItem[];
        };
    };
}

export interface Project {
    id: string;
    name: string;
    description?: string;
    content?: string;
    state: string;
    color?: string;
    icon?: string;
    createdAt: string;
    updatedAt: string;
    url: string;
    lead?: {
        name: string;
        email: string;
    };
    teams?: {
        nodes: Array<{
            name: string;
        }>;
    };
    documents?: {
        nodes: Array<{
            title: string;
            content: string;
        }>;
    };
}

export interface ProjectsResponse {
    data: {
        projects: {
            nodes: Project[];
        };
    };
}

export type StateColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
