import React, { useState } from 'react';
import './App.css';
import {
  Container,
  Box,
  CircularProgress,
  Alert,
  ThemeProvider,
  CssBaseline,
} from '@mui/material';
import { Typography } from '@mui/material';

// Import types
import { RoadmapItem, Project } from './types';

// Import theme
import { darkTheme } from './theme';

// Import hooks
import { useLinearData, useScrollBanner } from './hooks';

// Import utils
import {
  getAvailableVersions,
  filterIssuesByVersion,
  groupIssuesByState,
  calculateCompletionPercentage
} from './utils';

// Import components
import {
  Header,
  ProgressBar,
  VersionFilter,
  ProjectDetailsPanel,
  RoadmapColumn,
  FooterBanner,
  IssueModal,
  ProjectModal
} from './components';

function App() {
  // State for modals and filters
  const [selectedIssue, setSelectedIssue] = useState<RoadmapItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [versionFilter, setVersionFilter] = useState<string>('Abilities');

  // Custom hooks
  const { issues, projects, loading, error } = useLinearData();
  const showBanner = useScrollBanner();

  // Derived state
  const availableVersions = getAvailableVersions(issues);
  const allFilteredIssues = filterIssuesByVersion(issues, versionFilter);
  const groupedIssues = groupIssuesByState(allFilteredIssues);
  const completionPercentage = calculateCompletionPercentage(allFilteredIssues);

  // Event handlers
  const handleCardClick = (item: RoadmapItem) => {
    setSelectedIssue(item);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedIssue(null);
  };

  const handleVersionClick = (version: string) => {
    setVersionFilter(version);
  };

  const handleOpenProjectModal = (version: string) => {
    const matchingProject = projects.find(project =>
      project.name.toLowerCase().includes(version.toLowerCase())
    );

    if (matchingProject) {
      setSelectedProject(matchingProject);
      setProjectModalOpen(true);
    }
  };

  const getCurrentProject = () => {
    return projects.find(project =>
      project.name.toLowerCase().includes(versionFilter.toLowerCase())
    );
  };

  const handleCloseProjectModal = () => {
    setProjectModalOpen(false);
    setSelectedProject(null);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{
        minHeight: '100vh',
        backgroundImage: 'url(/background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backdropFilter: 'blur(5px)',
          background: 'rgba(0, 0, 0, 0.4)',
          zIndex: 1,
        },
        py: 3
      }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 }, position: 'relative', zIndex: 2 }}>
          <Header />

          <ProgressBar
            versionFilter={versionFilter}
            completionPercentage={completionPercentage}
            completedCount={allFilteredIssues.filter(issue => issue.state.name === 'Done').length}
            totalCount={allFilteredIssues.length}
          />

          <VersionFilter
            availableVersions={availableVersions}
            versionFilter={versionFilter}
            projects={projects}
            onVersionClick={handleVersionClick}
            onProjectModalOpen={handleOpenProjectModal}
          />

          {loading && (
            <Box display="flex" justifyContent="center" sx={{ py: 6 }}>
              <Box textAlign="center">
                <CircularProgress size={40} sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  Loading your roadmap...
                </Typography>
              </Box>
            </Box>
          )}

          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 4,
                borderRadius: 2,
                background: 'rgba(244, 67, 54, 0.1)',
                border: '1px solid rgba(244, 67, 54, 0.3)'
              }}
            >
              Error loading data: {error}. Make sure your backend server is running and `REACT_APP_API_URL` points to it.
            </Alert>
          )}

          {!loading && !error && (
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: '300px 1fr',
                md: '320px repeat(4, 1fr)'
              },
              gap: 3
            }}>
              {/* Project Details Panel */}
              <Box sx={{
                gridColumn: { xs: '1', sm: '1', md: '1' },
                gridRow: { xs: '1', sm: '1', md: '1' }
              }}>
                <ProjectDetailsPanel
                  currentProject={getCurrentProject()}
                  versionFilter={versionFilter}
                  onOpenProjectModal={handleOpenProjectModal}
                />
              </Box>

              {/* Roadmap Columns */}
              <Box sx={{
                gridColumn: { xs: '1', sm: '2', md: '2' },
                gridRow: { xs: '2', sm: '1', md: '1' }
              }}>
                <RoadmapColumn
                  title="To Do"
                  items={groupedIssues.todo}
                  chipColor="default"
                  onItemClick={handleCardClick}
                />
              </Box>

              <Box sx={{
                gridColumn: { xs: '1', sm: '2', md: '3' },
                gridRow: { xs: '3', sm: '1', md: '1' }
              }}>
                <RoadmapColumn
                  title="In Progress"
                  items={groupedIssues.inProgress}
                  chipColor="primary"
                  onItemClick={handleCardClick}
                />
              </Box>

              <Box sx={{
                gridColumn: { xs: '1', sm: '1', md: '4' },
                gridRow: { xs: '4', sm: '2', md: '1' }
              }}>
                <RoadmapColumn
                  title="In Testing"
                  items={groupedIssues.inReview}
                  chipColor="warning"
                  onItemClick={handleCardClick}
                />
              </Box>

              <Box sx={{
                gridColumn: { xs: '1', sm: '2', md: '5' },
                gridRow: { xs: '5', sm: '2', md: '1' }
              }}>
                <RoadmapColumn
                  title="Done"
                  items={groupedIssues.done}
                  chipColor="success"
                  onItemClick={handleCardClick}
                />
              </Box>
            </Box>
          )}

          {/* Modals */}
          <IssueModal
            open={modalOpen}
            issue={selectedIssue}
            onClose={handleCloseModal}
          />

          <ProjectModal
            open={projectModalOpen}
            project={selectedProject}
            onClose={handleCloseProjectModal}
          />
        </Container>
      </Box>

      <FooterBanner showBanner={showBanner} />
    </ThemeProvider>
  );
}

export default App;