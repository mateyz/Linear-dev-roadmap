import React from 'react';
import { Box, Typography, Button, Chip, Divider } from '@mui/material';
import { Project } from '../../types';

interface VersionFilterProps {
    availableVersions: string[];
    versionFilter: string;
    projects: Project[];
    onVersionClick: (version: string) => void;
    onProjectModalOpen: (version: string) => void;
}

const VersionFilter: React.FC<VersionFilterProps> = ({
    availableVersions,
    versionFilter,
    projects,
    onVersionClick,
    onProjectModalOpen
}) => {
    const getProjectIcon = (projectState?: string) => {
        const normalizedState = projectState?.toLowerCase();
        if (normalizedState === 'completed') return '✅';
        if (normalizedState === 'active' || normalizedState === 'started' || normalizedState === 'in-progress') return '🛠️';
        return '📋';
    };

    return (
        <Box sx={{ mt: 3, mb: 1 }}>
            <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                    mb: 2,
                    textAlign: 'center',
                    fontStyle: 'italic',
                    opacity: 0.8,
                    fontSize: '0.85rem'
                }}
            >
                💡 Click on a version to filter issues and view project details in the sidebar
            </Typography>
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: 1.5
            }}>
                {availableVersions.map((version) => {
                    const matchingProject = projects.find(project =>
                        project.name.toLowerCase().includes(version.toLowerCase())
                    );

                    return (
                        <Box key={version} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                            <Button
                                variant={versionFilter === version ? 'contained' : 'outlined'}
                                onClick={() => onVersionClick(version)}
                                sx={{
                                    borderRadius: 3,
                                    px: 3,
                                    py: 1,
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    textTransform: 'none',
                                    position: 'relative',
                                    cursor: 'pointer',
                                    background: versionFilter === version
                                        ? 'linear-gradient(135deg, rgba(63, 81, 181, 0.9), rgba(48, 63, 159, 0.9))'
                                        : 'rgba(255, 255, 255, 0.05)',
                                    backdropFilter: 'blur(15px)',
                                    border: versionFilter === version
                                        ? '1px solid rgba(63, 81, 181, 0.6)'
                                        : '1px solid rgba(255, 255, 255, 0.2)',
                                    color: versionFilter === version ? 'white' : 'text.primary',
                                    boxShadow: versionFilter === version
                                        ? '0 4px 15px rgba(63, 81, 181, 0.3), 0 0 20px rgba(63, 81, 181, 0.1)'
                                        : '0 2px 10px rgba(0, 0, 0, 0.1)',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        background: versionFilter === version
                                            ? 'linear-gradient(135deg, rgba(63, 81, 181, 1), rgba(48, 63, 159, 1))'
                                            : 'rgba(255, 255, 255, 0.15)',
                                        transform: 'translateY(-2px) scale(1.02)',
                                        boxShadow: versionFilter === version
                                            ? '0 6px 20px rgba(63, 81, 181, 0.4), 0 0 30px rgba(63, 81, 181, 0.2)'
                                            : '0 4px 15px rgba(255, 255, 255, 0.1), 0 0 25px rgba(255, 255, 255, 0.05)',
                                        borderColor: versionFilter === version
                                            ? 'rgba(63, 81, 181, 0.8)'
                                            : 'rgba(255, 255, 255, 0.4)',
                                    },
                                    '&:active': {
                                        transform: 'translateY(0) scale(0.98)',
                                    },
                                    '&::before': {
                                        content: '""',
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                        borderRadius: 3,
                                        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0))',
                                        opacity: versionFilter === version ? 1 : 0.7,
                                        transition: 'opacity 0.3s ease',
                                    },
                                    '&:hover::before': {
                                        opacity: 1,
                                    }
                                }}
                            >
                                <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    {getProjectIcon(matchingProject?.state)}
                                    {version}
                                </Box>
                            </Button>
                            {matchingProject && (
                                <Chip
                                    label={matchingProject.state}
                                    size="small"
                                    sx={{
                                        fontSize: '0.65rem',
                                        height: '18px',
                                        backgroundColor: matchingProject.state.toLowerCase() === 'completed' ? 'rgba(76, 175, 80, 0.2)' :
                                            (matchingProject.state.toLowerCase() === 'active' ||
                                                matchingProject.state.toLowerCase() === 'started' ||
                                                matchingProject.state.toLowerCase() === 'in-progress') ? 'rgba(255, 193, 7, 0.2)' :
                                                matchingProject.state.toLowerCase() === 'paused' ? 'rgba(255, 152, 0, 0.2)' :
                                                    'rgba(255, 255, 255, 0.1)',
                                        color: matchingProject.state.toLowerCase() === 'completed' ? '#4caf50' :
                                            (matchingProject.state.toLowerCase() === 'active' ||
                                                matchingProject.state.toLowerCase() === 'started' ||
                                                matchingProject.state.toLowerCase() === 'in-progress') ? '#ffc107' :
                                                matchingProject.state.toLowerCase() === 'paused' ? '#ff9800' :
                                                    'text.secondary',
                                        border: '1px solid',
                                        borderColor: matchingProject.state.toLowerCase() === 'completed' ? '#4caf50' :
                                            (matchingProject.state.toLowerCase() === 'active' ||
                                                matchingProject.state.toLowerCase() === 'started' ||
                                                matchingProject.state.toLowerCase() === 'in-progress') ? '#ffc107' :
                                                matchingProject.state.toLowerCase() === 'paused' ? '#ff9800' :
                                                    'rgba(255, 255, 255, 0.2)',
                                    }}
                                />
                            )}
                        </Box>
                    );
                })}
            </Box>
            <Divider sx={{ mt: 2, borderColor: '#333' }} />
        </Box>
    );
};

export default VersionFilter;
