import React, { useState, useEffect } from 'react';
import './App.css';
import {
  Card,
  CardContent,
  Typography,
  Container,
  Paper,
  Chip,
  Box,
  CircularProgress,
  Alert,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Divider,
  Modal,
  IconButton,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  LinearProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ReactMarkdown from 'react-markdown';

interface RoadmapItem {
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

interface LinearResponse {
  data: {
    issues: {
      nodes: RoadmapItem[];
    };
  };
}

interface Project {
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

interface ProjectsResponse {
  data: {
    projects: {
      nodes: Project[];
    };
  };
}

function App() {
  const [issues, setIssues] = useState<RoadmapItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<RoadmapItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [versionFilter, setVersionFilter] = useState<string>('Alpha');

  // Create dark theme
  const darkTheme = createTheme({
    palette: {
      mode: 'dark',
      primary: {
        main: '#3f51b5',
        light: '#7986cb',
        dark: '#303f9f',
      },
      secondary: {
        main: '#f50057',
      },
      background: {
        default: '#0a0a0a',
        paper: '#1a1a1a',
      },
      text: {
        primary: '#ffffff',
        secondary: '#b3b3b3',
      },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            background: 'rgba(30, 30, 30, 0.85)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 25px rgba(0,0,0,0.4)',
              background: 'rgba(40, 40, 40, 0.9)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            background: 'rgba(20, 20, 20, 0.7)',
            backdropFilter: 'blur(15px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            fontSize: '0.75rem',
            height: '24px',
          },
        },
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h3: {
        fontWeight: 700,
        letterSpacing: '-0.02em',
      },
      h5: {
        fontWeight: 600,
        letterSpacing: '-0.01em',
      },
      h6: {
        fontWeight: 500,
        fontSize: '1rem',
        letterSpacing: '-0.01em',
      },
    },
  });

  useEffect(() => {
    const fetchLinearData = async () => {
      try {
        setLoading(true);
        // Use environment variable for API endpoint, fallback to localhost for development
        const apiUrl = "https://mateyz-github-io.vercel.app"
        const response = await fetch(`${apiUrl}/api/linear`);

        // Fetch both issues and projects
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

  // Get all unique version labels from issues
  const getAvailableVersions = () => {
    const versions = new Set<string>();
    versions.add("Beta");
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

  // Filter issues by selected version
  const filterIssuesByVersion = (issueList: RoadmapItem[]) => {
    if (versionFilter === 'all') return issueList;

    return issueList.filter(issue => {
      if (!issue.labels?.nodes) return false;
      return issue.labels.nodes.some(label => label.name === versionFilter);
    });
  };

  // Group issues by state (with version filtering applied)
  const allFilteredIssues = filterIssuesByVersion(issues);
  const todoItems = allFilteredIssues.filter(item => item.state.name === 'Todo');
  const inProgressItems = allFilteredIssues.filter(item => item.state.name === 'In Progress');
  const inReviewItems = allFilteredIssues.filter(item => item.state.name === 'In Review');
  const doneItems = allFilteredIssues.filter(item => item.state.name === 'Done');

  const getStateColor = (stateName: string) => {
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

  const getColumnIcon = (stateName: string) => {
    // Removed emojis as requested
    return '';
  };

  const handleCardClick = (item: RoadmapItem) => {
    setSelectedIssue(item);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedIssue(null);
  };

  // Function to handle version button clicks (filter and show project details)
  const handleVersionClick = (version: string) => {
    // Set the filter to this version
    setVersionFilter(version);
  };

  // Function to open full project details modal
  const handleOpenProjectModal = (version: string) => {
    const matchingProject = projects.find(project =>
      project.name.toLowerCase().includes(version.toLowerCase())
    );

    if (matchingProject) {
      setSelectedProject(matchingProject);
      setProjectModalOpen(true);
    }
  };

  // Get the currently selected project based on version filter
  const getCurrentProject = () => {
    return projects.find(project =>
      project.name.toLowerCase().includes(versionFilter.toLowerCase())
    );
  };

  const handleCloseProjectModal = () => {
    setProjectModalOpen(false);
    setSelectedProject(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPriorityLabel = (priority?: number) => {
    if (!priority) return 'None';
    switch (priority) {
      case 1: return 'Urgent';
      case 2: return 'High';
      case 3: return 'Medium';
      case 4: return 'Low';
      default: return 'None';
    }
  };

  // Function to clean markdown by removing image syntax
  const cleanMarkdown = (markdown: string) => {
    if (!markdown) return '';
    // Remove image syntax: ![alt text](url) or ![alt text](url "title")
    return markdown.replace(/!\[.*?\]\(.*?\)/g, '');
  };

  const renderCard = (item: RoadmapItem) => (
    <Card
      key={item.id}
      sx={{
        mb: 1.5,
        cursor: 'pointer',
        borderRadius: 2,
      }}
      onClick={() => handleCardClick(item)}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Typography
          variant="h6"
          component="h3"
          gutterBottom
          sx={{
            mb: 1,
            lineHeight: 1.3,
            fontSize: '0.95rem'
          }}
        >
          {item.title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* State chips removed from cards as requested */}

          {item.assignee && (
            <Chip
              label={item.assignee.name}
              size="small"
              variant="outlined"
              sx={{ fontSize: '0.7rem' }}
            />
          )}
          {/* Category labels (Feature, User interface, Modelling, etc.) */}
          {item.labels?.nodes && item.labels.nodes
            .filter(label => {
              const name = label.name.toLowerCase();
              // Show category labels - exclude version-related labels
              return !(name.includes('version') ||
                name.includes('alpha') ||
                name.includes('beta') ||
                name.includes('v1') ||
                name.includes('v2') ||
                name.includes('release'));
            })
            .map((label) => (
              <Chip
                key={label.id}
                label={label.name}
                size="small"
                variant="outlined"
                sx={{
                  fontSize: '0.65rem',
                  backgroundColor: `${label.color}20`,
                  borderColor: label.color,
                  color: label.color
                }}
              />
            ))
          }
          {/* Version labels */}

        </Box>
      </CardContent>
    </Card>
  );

  // Calculate completion percentage for the currently filtered version
  const completionPercentage = allFilteredIssues.length > 0 ?
    Math.round((allFilteredIssues.filter(issue => issue.state.name === 'Done').length / allFilteredIssues.length) * 100) : 0;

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
          <Box textAlign="center" sx={{ mb: 4 }}>
            {/* Add Mako Logo */}
            <Box sx={{ mb: 0 }}>
              <img
                src="/mako_logo.png"
                alt="Mako Magic Logo"
                style={{
                  height: '250px',
                  width: 'auto',
                  filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.filter = 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.4))';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.filter = 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))';
                }}
              />
            </Box>

            <Typography variant="body1" color="text.secondary" sx={{
              mb: 3,
              fontStyle: 'arialbold',
              opacity: 1,
              fontSize: '1rem'
            }}>
              Welcome to the Mako Magic roadmap, this is what's being worked on in the game currently!<br />All items are subject to change.<br />Click on any item to see more details.
            </Typography>

            {/* Progress Bar */}
            <Box sx={{
              width: '100%',
              maxWidth: 400,
              mb: 2,
              mx: 'auto',
              px: 2,
              py: 1,
              borderRadius: 2,
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.85rem' }}>
                  {versionFilter} Progress
                </Typography>
                <Typography variant="body2" sx={{
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  color: completionPercentage > 75 ? '#4caf50' :
                    completionPercentage > 50 ? '#ffc107' :
                      completionPercentage > 25 ? '#ff9800' : '#f44336'
                }}>
                  {completionPercentage}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={completionPercentage}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 3,
                    background: completionPercentage > 75 ?
                      'linear-gradient(45deg, #4caf50 30%, #66bb6a 90%)' :
                      completionPercentage > 50 ?
                        'linear-gradient(45deg, #ffc107 30%, #ffb74d 90%)' :
                        completionPercentage > 25 ?
                          'linear-gradient(45deg, #ff9800 30%, #ffb74d 90%)' :
                          'linear-gradient(45deg, #f44336 30%, #ef5350 90%)'
                  }
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 0.5 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                  {allFilteredIssues.filter(issue => issue.state.name === 'Done').length} of {allFilteredIssues.length} complete
                </Typography>
              </Box>
            </Box>

            {/* Version Filter Buttons */}
            <Box sx={{ mt: 3, mb: 1 }}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  mb: 2,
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

                {getAvailableVersions().map((version) => {
                  // Find matching project for this version
                  const matchingProject = projects.find(project =>
                    project.name.toLowerCase().includes(version.toLowerCase())
                  );

                  return (
                    <Box key={version} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                      {/* Main Version Button - Filters Issues and Shows Project Details */}
                      <Button
                        variant={versionFilter === version ? 'contained' : 'outlined'}
                        onClick={() => handleVersionClick(version)}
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
                          📋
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
            </Box>

            <Divider sx={{ mt: 2, borderColor: '#333' }} />
          </Box>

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
              Error loading data: {error}. Make sure your backend server is running on localhost:3000.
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
              {/* Static Project Details Panel */}
              <Box sx={{
                gridColumn: { xs: '1', sm: '1', md: '1' },
                gridRow: { xs: '1', sm: '1', md: '1' }
              }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    height: 'fit-content',
                    minHeight: '400px',
                    position: 'sticky',
                    top: '20px',
                    background: 'rgba(25, 25, 35, 0.8)',
                    border: '1px solid rgba(63, 81, 181, 0.2)',
                  }}
                >
                  {getCurrentProject() ? (
                    <>
                      <Box sx={{ mb: 2, pb: 2, borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, color: 'primary.main' }}>
                            📋 {versionFilter}
                          </Typography>
                          <Chip
                            label={getCurrentProject()?.state}
                            size="small"
                            sx={{
                              fontSize: '0.65rem',
                              height: '20px',
                              backgroundColor: getCurrentProject()?.state.toLowerCase() === 'completed' ? 'rgba(76, 175, 80, 0.2)' :
                                (getCurrentProject()?.state.toLowerCase() === 'active' ||
                                  getCurrentProject()?.state.toLowerCase() === 'started' ||
                                  getCurrentProject()?.state.toLowerCase() === 'in-progress') ? 'rgba(255, 193, 7, 0.2)' :
                                  getCurrentProject()?.state.toLowerCase() === 'paused' ? 'rgba(255, 152, 0, 0.2)' :
                                    'rgba(255, 255, 255, 0.1)',
                              color: getCurrentProject()?.state.toLowerCase() === 'completed' ? '#4caf50' :
                                (getCurrentProject()?.state.toLowerCase() === 'active' ||
                                  getCurrentProject()?.state.toLowerCase() === 'started' ||
                                  getCurrentProject()?.state.toLowerCase() === 'in-progress') ? '#ffc107' :
                                  getCurrentProject()?.state.toLowerCase() === 'paused' ? '#ff9800' :
                                    'text.secondary',
                              border: '1px solid',
                              borderColor: getCurrentProject()?.state.toLowerCase() === 'completed' ? '#4caf50' :
                                (getCurrentProject()?.state.toLowerCase() === 'active' ||
                                  getCurrentProject()?.state.toLowerCase() === 'started' ||
                                  getCurrentProject()?.state.toLowerCase() === 'in-progress') ? '#ffc107' :
                                  getCurrentProject()?.state.toLowerCase() === 'paused' ? '#ff9800' :
                                    'rgba(255, 255, 255, 0.2)',
                            }}
                          />
                        </Box>
                        <Typography variant="h5" sx={{ fontSize: '1.1rem', fontWeight: 700, mb: 1 }}>
                          {getCurrentProject()?.name}
                        </Typography>
                        {getCurrentProject()?.lead && (
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                            Lead: {getCurrentProject()!.lead!.name}
                          </Typography>
                        )}
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontSize: '0.9rem', fontWeight: 600, mb: 1, color: 'primary.light' }}>
                          Project Overview
                        </Typography>
                        {(getCurrentProject()?.description || getCurrentProject()?.content) ? (
                          <Box
                            sx={{
                              maxHeight: '250px',
                              overflow: 'auto',
                              pr: 1,
                              '& h1, & h2, & h3, & h4, & h5, & h6': {
                                color: 'text.primary',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                marginTop: 0.5,
                                marginBottom: 0.25,
                              },
                              '& p': {
                                color: 'text.primary',
                                fontSize: '0.75rem',
                                lineHeight: 1.4,
                                marginBottom: 0.5,
                              },
                              '& ul, & ol': {
                                color: 'text.primary',
                                fontSize: '0.75rem',
                                paddingLeft: 1,
                              },
                              '& li': {
                                marginBottom: 0.125,
                              },
                              '& code': {
                                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                padding: '1px 2px',
                                borderRadius: 1,
                                fontSize: '0.7em',
                              },
                              '& blockquote': {
                                borderLeft: '2px solid rgba(63, 81, 181, 0.5)',
                                paddingLeft: 1,
                                marginLeft: 0,
                                fontStyle: 'italic',
                                fontSize: '0.75rem',
                              },
                              '& a': {
                                color: 'primary.light',
                                fontSize: '0.75rem',
                              },
                              '&::-webkit-scrollbar': {
                                width: '4px',
                              },
                              '&::-webkit-scrollbar-track': {
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: '2px',
                              },
                              '&::-webkit-scrollbar-thumb': {
                                background: 'rgba(63, 81, 181, 0.5)',
                                borderRadius: '2px',
                              },
                            }}
                          >
                            <ReactMarkdown>
                              {cleanMarkdown(getCurrentProject()?.content || getCurrentProject()?.description || '')}
                            </ReactMarkdown>
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', fontStyle: 'italic' }}>
                            No description available for this project.
                          </Typography>
                        )}
                      </Box>

                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => handleOpenProjectModal(versionFilter)}
                        sx={{
                          fontSize: '0.75rem',
                          py: 0.5,
                          px: 1.5,
                          borderColor: 'primary.main',
                          color: 'primary.main',
                          '&:hover': {
                            borderColor: 'primary.light',
                            background: 'rgba(63, 81, 181, 0.1)',
                          }
                        }}
                      >
                        View Full Details
                      </Button>
                    </>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'text.secondary' }}>
                        📋 Project Details
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', fontStyle: 'italic' }}>
                        Select a version to view project details
                      </Typography>
                    </Box>
                  )}
                </Paper>
              </Box>

              {/* Todo Column */}
              <Box sx={{
                gridColumn: { xs: '1', sm: '2', md: '2' },
                gridRow: { xs: '2', sm: '1', md: '1' }
              }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    height: 'fit-content',
                    minHeight: '200px'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h5" component="h2" sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
                      To Do
                    </Typography>
                    <Chip
                      label={todoItems.length}
                      size="small"
                      sx={{ ml: 'auto', minWidth: '28px' }}
                      color="default"
                    />
                  </Box>
                  {todoItems.map(renderCard)}
                  {todoItems.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 3 }}>
                      No pending tasks
                    </Typography>
                  )}
                </Paper>
              </Box>

              <Box sx={{
                gridColumn: { xs: '1', sm: '2', md: '3' },
                gridRow: { xs: '3', sm: '1', md: '1' }
              }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    height: 'fit-content',
                    minHeight: '200px'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h5" component="h2" sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
                      In Progress
                    </Typography>
                    <Chip
                      label={inProgressItems.length}
                      size="small"
                      sx={{ ml: 'auto', minWidth: '28px' }}
                      color="primary"
                    />
                  </Box>
                  {inProgressItems.map(renderCard)}
                  {inProgressItems.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 3 }}>
                      No active tasks
                    </Typography>
                  )}
                </Paper>
              </Box>

              <Box sx={{
                gridColumn: { xs: '1', sm: '1', md: '4' },
                gridRow: { xs: '4', sm: '2', md: '1' }
              }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    height: 'fit-content',
                    minHeight: '200px'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h5" component="h2" sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
                      In Review
                    </Typography>
                    <Chip
                      label={inReviewItems.length}
                      size="small"
                      sx={{ ml: 'auto', minWidth: '28px' }}
                      color="warning"
                    />
                  </Box>
                  {inReviewItems.map(renderCard)}
                  {inReviewItems.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 3 }}>
                      No items under review
                    </Typography>
                  )}
                </Paper>
              </Box>

              <Box sx={{
                gridColumn: { xs: '1', sm: '2', md: '5' },
                gridRow: { xs: '5', sm: '2', md: '1' }
              }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    height: 'fit-content',
                    minHeight: '200px'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h5" component="h2" sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
                      Done
                    </Typography>
                    <Chip
                      label={doneItems.length}
                      size="small"
                      sx={{ ml: 'auto', minWidth: '28px' }}
                      color="success"
                    />
                  </Box>
                  {doneItems.map(renderCard)}
                  {doneItems.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', textAlign: 'center', py: 3 }}>
                      No completed tasks
                    </Typography>
                  )}
                </Paper>
              </Box>
            </Box>
          )}

          {/* Issue Details Modal */}
          <Modal
            open={modalOpen}
            onClose={handleCloseModal}
            aria-labelledby="issue-modal-title"
            aria-describedby="issue-modal-description"
          >
            <Box sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: { xs: '90%', sm: '80%', md: '600px' },
              maxHeight: '90vh',
              overflow: 'auto',
              background: 'rgba(20, 20, 20, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 3,
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.5)',
              p: 0,
            }}>
              {selectedIssue && (
                <>
                  <Box sx={{ p: 3, borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ flex: 1, mr: 2 }}>
                      <Typography id="issue-modal-title" variant="h5" component="h2" gutterBottom>
                        {selectedIssue.title}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                        <Chip
                          label={selectedIssue.state.name}
                          color={getStateColor(selectedIssue.state.name) as any}
                          size="small"
                        />
                        {selectedIssue.priority && (
                          <Chip
                            label={`Priority: ${getPriorityLabel(selectedIssue.priority)}`}
                            size="small"
                            variant="outlined"
                          />
                        )}
                        {selectedIssue.estimate && (
                          <Chip
                            label={`${selectedIssue.estimate} pts`}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                    <IconButton onClick={handleCloseModal} sx={{ color: 'text.secondary' }}>
                      <CloseIcon />
                    </IconButton>
                  </Box>

                  <Box sx={{ p: 3 }}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 600 }}>
                        Description
                      </Typography>
                      {selectedIssue.description ? (
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: 2,
                            '& h1, & h2, & h3, & h4, & h5, & h6': {
                              color: 'text.primary',
                              marginTop: 1,
                              marginBottom: 0.25,
                              fontSize: '0.9rem',
                              fontWeight: 600,
                            },
                            '& h1': {
                              fontSize: '0.95rem',
                            },
                            '& h2': {
                              fontSize: '0.925rem',
                            },
                            '& p': {
                              color: 'text.primary',
                              lineHeight: 1.4,
                              marginBottom: 0.5,
                              fontSize: '0.8rem',
                            },
                            '& ul, & ol': {
                              color: 'text.primary',
                              paddingLeft: 1.25,
                              fontSize: '0.8rem',
                            },
                            '& li': {
                              marginBottom: 0.125,
                            },
                            '& code': {
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              padding: '1px 2px',
                              borderRadius: 1,
                              fontSize: '0.75em',
                            },
                            '& pre': {
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              padding: 1,
                              borderRadius: 1,
                              overflow: 'auto',
                              fontSize: '0.75rem',
                            },
                            '& blockquote': {
                              borderLeft: '2px solid rgba(255, 255, 255, 0.3)',
                              paddingLeft: 1,
                              marginLeft: 0,
                              fontStyle: 'italic',
                              fontSize: '0.8rem',
                            },
                            '& a': {
                              color: 'primary.main',
                              textDecoration: 'none',
                              fontSize: '0.8rem',
                              '&:hover': {
                                textDecoration: 'underline',
                              },
                            },
                          }}
                        >
                          <ReactMarkdown>
                            {cleanMarkdown(selectedIssue.description)}
                          </ReactMarkdown>
                        </Paper>
                      ) : (
                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                          No description available for this issue.
                        </Typography>
                      )}
                    </Box>

                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2, mb: 3 }}>
                      {selectedIssue.assignee && (
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">
                            Assignee
                          </Typography>
                          <Typography variant="body2">
                            {selectedIssue.assignee.name}
                          </Typography>
                        </Box>
                      )}

                      {selectedIssue.team && (
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">
                            Team
                          </Typography>
                          <Typography variant="body2">
                            {selectedIssue.team.name}
                          </Typography>
                        </Box>
                      )}

                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                          Created
                        </Typography>
                        <Typography variant="body2">
                          {formatDate(selectedIssue.createdAt)}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                          Updated
                        </Typography>
                        <Typography variant="body2">
                          {formatDate(selectedIssue.updatedAt)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                      <Button variant="contained" onClick={handleCloseModal}>
                        Close
                      </Button>
                    </Box>
                  </Box>
                </>
              )}
            </Box>
          </Modal>

          {/* Project Details Modal */}
          <Modal
            open={projectModalOpen}
            onClose={handleCloseProjectModal}
            aria-labelledby="project-modal-title"
            aria-describedby="project-modal-description"
          >
            <Box sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: { xs: '90%', sm: '80%', md: '600px' },
              maxHeight: '90vh',
              overflow: 'auto',
              background: 'rgba(20, 20, 20, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 3,
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.5)',
              p: 0,
            }}>
              {selectedProject && (
                <>
                  <Box sx={{ p: 3, borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ flex: 1, mr: 2 }}>
                      <Typography id="project-modal-title" variant="h5" component="h2" gutterBottom>
                        {selectedProject.name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                        <Chip
                          label={selectedProject.state}
                          color="primary"
                          size="small"
                        />
                        {selectedProject.lead && (
                          <Chip
                            label={`Lead: ${selectedProject.lead.name}`}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                    <IconButton onClick={handleCloseProjectModal} sx={{ color: 'text.secondary' }}>
                      <CloseIcon />
                    </IconButton>
                  </Box>

                  <Box sx={{ p: 3 }}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 600 }}>
                        Project Description
                      </Typography>
                      {(selectedProject.description || selectedProject.content) ? (
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: 2,
                            '& h1, & h2, & h3, & h4, & h5, & h6': {
                              color: 'text.primary',
                              marginTop: 1,
                              marginBottom: 0.25,
                              fontSize: '0.9rem',
                              fontWeight: 600,
                            },
                            '& h1': {
                              fontSize: '0.95rem',
                            },
                            '& h2': {
                              fontSize: '0.925rem',
                            },
                            '& p': {
                              color: 'text.primary',
                              lineHeight: 1.4,
                              marginBottom: 0.5,
                              fontSize: '0.8rem',
                            },
                            '& ul, & ol': {
                              color: 'text.primary',
                              paddingLeft: 1.25,
                              fontSize: '0.8rem',
                            },
                            '& li': {
                              marginBottom: 0.125,
                            },
                            '& code': {
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              padding: '1px 2px',
                              borderRadius: 1,
                              fontSize: '0.75em',
                            },
                            '& pre': {
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              padding: 1,
                              borderRadius: 1,
                              overflow: 'auto',
                              fontSize: '0.75rem',
                            },
                            '& blockquote': {
                              borderLeft: '2px solid rgba(255, 255, 255, 0.3)',
                              paddingLeft: 1,
                              marginLeft: 0,
                              fontStyle: 'italic',
                              fontSize: '0.8rem',
                            },
                            '& a': {
                              color: 'primary.main',
                              textDecoration: 'none',
                              fontSize: '0.8rem',
                              '&:hover': {
                                textDecoration: 'underline',
                              },
                            },
                          }}
                        >
                          <ReactMarkdown>
                            {cleanMarkdown(selectedProject.content || selectedProject.description || '')}
                          </ReactMarkdown>
                        </Paper>
                      ) : (
                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                          No description available for this project.
                        </Typography>
                      )}

                      {/* Show documents if available */}
                      {selectedProject.documents?.nodes && selectedProject.documents.nodes.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 600 }}>
                            Project Documents
                          </Typography>
                          {selectedProject.documents.nodes.map((doc, index) => (
                            <Paper
                              key={index}
                              elevation={0}
                              sx={{
                                p: 2,
                                mb: 2,
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: 2,
                              }}
                            >
                              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                                {doc.title}
                              </Typography>
                              <ReactMarkdown>
                                {cleanMarkdown(doc.content)}
                              </ReactMarkdown>
                            </Paper>
                          ))}
                        </Box>
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                      <Button variant="contained" onClick={handleCloseProjectModal}>
                        Close
                      </Button>
                    </Box>
                  </Box>
                </>
              )}
            </Box>
          </Modal>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;