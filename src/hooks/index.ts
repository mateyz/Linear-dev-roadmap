import { useState, useEffect } from 'react';
import { RoadmapItem, Project, LinearResponse, ProjectsResponse } from '../types';

export const useLinearData = () => {
    const [issues, setIssues] = useState<RoadmapItem[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchLinearData = async () => {
            try {
                setLoading(true);
                // Replace with your actual API URL
                const apiUrl = "https://mateyz-github-io.vercel.app";

                const [issuesResponse, projectsResponse] = await Promise.all([
                    fetch(`${apiUrl}/api/linear`),
                    fetch(`${apiUrl}/api/projects`)
                ]);

                if (!issuesResponse.ok || !projectsResponse.ok) {
                    throw new Error(`HTTP error! status: ${issuesResponse.status} / ${projectsResponse.status}`);
                }

                const issuesData: LinearResponse = await issuesResponse.json();
                const projectsData: ProjectsResponse = await projectsResponse.json();

                setIssues(issuesData.data.issues.nodes);
                setProjects(projectsData.data.projects.nodes);
                setError(null);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to fetch data');
                console.error('Error fetching Linear data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchLinearData();
    }, []);

    return { issues, projects, loading, error };
};

export const useScrollBanner = () => {
    const [showBanner, setShowBanner] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = docHeight > 0 ? (scrollY / docHeight) : 0;
            setShowBanner(scrollPercent > 0.95);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return showBanner;
};
