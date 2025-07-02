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
  InputLabel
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

function App() {
  const [issues, setIssues] = useState<RoadmapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<RoadmapItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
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
        const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3000';
        const response = await fetch(`${apiUrl}/api/linear`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: LinearResponse = await response.json();
        setIssues(data.data.issues.nodes);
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
            versions.add(label.name);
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
          <Chip
            label={item.state.name}
            color={getStateColor(item.state.name) as any}
            size="small"
            variant="filled"
          />
          {item.assignee && (
            <Chip
              label={item.assignee.name}
              size="small"
              variant="outlined"
              sx={{ fontSize: '0.7rem' }}
            />
          )}
          {/* Version labels */}
          {item.labels?.nodes && item.labels.nodes
            .filter(label =>
              label.name.toLowerCase().includes('version') ||
              label.name.toLowerCase().includes('alpha') ||
              label.name.toLowerCase().includes('beta') ||
              label.name.toLowerCase().includes('v1') ||
              label.name.toLowerCase().includes('v2') ||
              label.name.toLowerCase().includes('release')
            )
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
        </Box>
      </CardContent>
    </Card>
  );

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
            <Typography
              variant="h3"
              component="h1"
              gutterBottom
              sx={{
                background: 'linear-gradient(45deg, #0d47a1, #1565c0, #1976d2, #1e88e5)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: '0 0 8px rgba(13, 71, 161, 0.6), 0 0 16px rgba(21, 101, 192, 0.4)',
                filter: 'drop-shadow(0 0 6px rgba(13, 71, 161, 0.5))',
                mb: 1,
                fontWeight: 800,
                letterSpacing: '-0.01em'
              }}
            >
              Mako Magic Roadmap
            </Typography>
            <Typography variant="body1" color="text.secondary">
              This is what is being worked on right now! All items are subject to change.<br />Click on any item to see more details.
            </Typography>

            {/* Version Filter Buttons */}
            <Box sx={{
              mt: 3,
              mb: 2,
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 1.5
            }}>

              {getAvailableVersions().map((version) => (
                <Button
                  key={version}
                  variant={versionFilter === version ? 'contained' : 'outlined'}
                  onClick={() => setVersionFilter(version)}
                  sx={{
                    borderRadius: 2,
                    px: 2,
                    py: 0.5,
                    fontSize: '0.85rem',
                    background: versionFilter === version
                      ? 'rgba(63, 81, 181, 0.8)'
                      : 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: versionFilter === version ? 'white' : 'text.primary',
                    '&:hover': {
                      background: versionFilter === version
                        ? 'rgba(63, 81, 181, 0.9)'
                        : 'rgba(255, 255, 255, 0.1)',
                    }
                  }}
                >
                  {version}
                </Button>
              ))}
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
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)'
              },
              gap: 3
            }}>
              <Box>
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

              <Box>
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

              <Box>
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

              <Box>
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
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
