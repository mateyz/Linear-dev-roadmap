import { RoadmapItem, StateColor } from '../types';

const VERSION_LABEL_KEYWORDS = [
    'roleplay',
    'abilities',
    'expansion',
    'version',
    'release',
    'v1',
    'v2',
    'v3'
];

export const isVersionLabel = (labelName: string): boolean => {
    const normalizedName = labelName.toLowerCase();
    return VERSION_LABEL_KEYWORDS.some(keyword => normalizedName.includes(keyword));
};

export const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

export const getPriorityLabel = (priority?: number): string => {
    if (!priority) return 'None';
    switch (priority) {
        case 1: return 'Urgent';
        case 2: return 'High';
        case 3: return 'Medium';
        case 4: return 'Low';
        default: return 'None';
    }
};

export const getStateColor = (stateName: string): StateColor => {
    switch (stateName.toLowerCase()) {
        case 'todo': return 'default';
        case 'in progress': return 'primary';
        case 'in review': return 'warning';
        case 'done':
        case 'completed':
        case 'closed': return 'success';
        default: return 'default';
    }
};

export const cleanMarkdown = (markdown: string): string => {
    if (!markdown) return '';
    // Remove image syntax: ![alt text](url) or ![alt text](url "title")
    return markdown.replace(/!\[.*?\]\(.*?\)/g, '');
};

export const getAvailableVersions = (issues: RoadmapItem[]): string[] => {
    const versions = new Set<string>();
    issues.forEach(issue => {
        if (issue.labels?.nodes) {
            issue.labels.nodes.forEach(label => {
                if (isVersionLabel(label.name)) {
                    if (!versions.has(label.name.toLowerCase())) {
                        versions.add(label.name);
                    }
                }
            });
        }
    });

    return Array.from(versions).sort((a, b) => {
        const normalizedA = a.toLowerCase();
        const normalizedB = b.toLowerCase();

        if (normalizedA.includes('roleplay') && !normalizedB.includes('roleplay')) return -1;
        if (!normalizedA.includes('roleplay') && normalizedB.includes('roleplay')) return 1;
        return a.localeCompare(b);
    });
};

export const filterIssuesByVersion = (issueList: RoadmapItem[], versionFilter: string): RoadmapItem[] => {
    if (versionFilter === 'all') return issueList;
    const normalizedFilter = versionFilter.toLowerCase();

    return issueList.filter(issue => {
        if (!issue.labels?.nodes) return false;
        return issue.labels.nodes.some(label => label.name.toLowerCase() === normalizedFilter);
    });
};

export const groupIssuesByState = (issues: RoadmapItem[]) => {
    return {
        todo: issues.filter(item => item.state.name === 'Todo'),
        inProgress: issues.filter(item => item.state.name === 'In Progress'),
        inReview: issues.filter(item => item.state.name === 'In Review'),
        done: issues.filter(item => item.state.name === 'Done'),
    };
};

export const calculateCompletionPercentage = (issues: RoadmapItem[]): number => {
    if (issues.length === 0) return 0;
    const completed = issues.filter(issue => issue.state.name === 'Done').length;
    return Math.round((completed / issues.length) * 100);
};
