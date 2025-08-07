import { RoadmapItem, StateColor } from '../types';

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
                // Add common version patterns - you can customize this
                if (label.name.toLowerCase().includes('version') ||
                    label.name.toLowerCase().includes('alpha') ||
                    label.name.toLowerCase().includes('beta') ||
                    label.name.toLowerCase().includes('v1') ||
                    label.name.toLowerCase().includes('v2') ||
                    label.name.toLowerCase().includes('release')) {
                    if (!versions.has(label.name.toLowerCase())) {
                        versions.add(label.name);
                    }
                }
            });
        }
    });

    return Array.from(versions).sort();
};

export const filterIssuesByVersion = (issueList: RoadmapItem[], versionFilter: string): RoadmapItem[] => {
    if (versionFilter === 'all') return issueList;

    return issueList.filter(issue => {
        if (!issue.labels?.nodes) return false;
        return issue.labels.nodes.some(label => label.name === versionFilter);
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
