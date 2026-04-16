import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Card, 
  Typography, 
  Button, 
  CircularProgress, 
  LinearProgress,
  Fade,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Grid,
  Chip,
  Tooltip,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { Zap, CloudDownload, Router, CheckCircle2, AlertCircle, Wifi, Activity, Signal, RefreshCw } from 'lucide-react';

function App() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // États pour le redémarrage (Reboot)
  const [loading, setLoading] = useState(false);
  
  // États pour le test de débit (Speedtest)
  const [speedLoading, setSpeedLoading] = useState(false);
  const [speed, setSpeed] = useState(null);
  const [speedHistory, setSpeedHistory] = useState([]);
  
  // États pour la DHCP table
  const [dhcpLoading, setDhcpLoading] = useState(false);
  const [dhcpDevices, setDhcpDevices] = useState([]);
  const [showDhcp, setShowDhcp] = useState(false);
  
  // État pour les messages de retour
  const [msg, setMsg] = useState('Prêt pour une action...');
  const [status, setStatus] = useState('idle'); // 'idle', 'success', 'error'

  const handleAction = async (type) => {
    setMsg('');
    setStatus('idle');

    if (type === 'reboot') {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:3001/api/reboot', { method: 'POST' });
        const data = await res.json();
        
        setMsg(data.message);
        setStatus('success');
      } catch (e) { 
        setMsg('Impossible de joindre le serveur Node');
        setStatus('error');
      }
      setLoading(false);
    } 
    
    else if (type === 'speed') {
      setSpeedLoading(true);
      setSpeed(null);
      setMsg('Calcul de la vitesse en cours...');
      
      try {
        const res = await fetch('http://localhost:3001/api/speedtest');
        const data = await res.json();
        
        if (data.status === "success") {
          setSpeed(data.speed);
          setSpeedHistory([...speedHistory.slice(-4), data.speed]);
          setMsg('✅ Test de débit terminé');
          setStatus('success');
        } else {
          setMsg(data.message || 'Le test a échoué');
          setStatus('error');
        }
      } catch (e) { 
        setMsg('Erreur de connexion au service Speedtest');
        setStatus('error');
      }
      setSpeedLoading(false);
    }
    
    else if (type === 'dhcp') {
      setDhcpLoading(true);
      setMsg('Récupération de la table DHCP...');
      
      try {
        const res = await fetch('http://localhost:3001/api/dhcp-table');
        const data = await res.json();
        
        if (data.status === "success") {
          setDhcpDevices(data.devices);
          setShowDhcp(true);
          setMsg(`✅ ${data.devices.length} appareil(s) connecté(s)`);
          setStatus('success');
        } else {
          setMsg(data.message || 'Erreur de récupération');
          setStatus('error');
        }
      } catch (e) { 
        setMsg('Erreur de connexion au serveur');
        setStatus('error');
      }
      setDhcpLoading(false);
    }
  };

  const getSpeedColor = () => {
    if (!speed) return '#667eea';
    if (speed > 50) return '#10b981';
    if (speed > 20) return '#3b82f6';
    if (speed > 10) return '#f59e0b';
    return '#ef4444';
  };

  const getSpeedStatus = () => {
    if (!speed) return '';
    if (speed > 50) return '🚀 Excellent';
    if (speed > 20) return '✅ Bon';
    if (speed > 10) return '⚠️ Lent';
    return '❌ Très lent';
  };

  const ActionButtons = () => (
    <Grid container spacing={isMobile ? 1 : 2}>
      <Grid item xs={12} sm={6} md={4}>
        <Tooltip title="Redémarrer le modem">
          <Button 
            fullWidth 
            variant="contained" 
            size="large"
            sx={{ 
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              borderRadius: '12px', 
              py: isMobile ? 1.5 : 2, 
              fontWeight: 'bold', 
              boxShadow: '0 10px 30px rgba(239, 68, 68, 0.3)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              border: 'none',
              fontSize: isMobile ? '0.9rem' : '1rem',
              '&:hover': {
                transform: 'translateY(-4px) scale(1.02)',
                boxShadow: '0 20px 40px rgba(239, 68, 68, 0.4)'
              },
              '&:active': {
                transform: 'translateY(-2px) scale(0.98)'
              }
            }}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Zap size={20} strokeWidth={3} />}
            onClick={() => handleAction('reboot')} 
            disabled={loading || speedLoading || dhcpLoading}
          >
            {isMobile ? 'Restart' : 'Redémarrer'}
          </Button>
        </Tooltip>
      </Grid>
      
      <Grid item xs={12} sm={6} md={4}>
        <Tooltip title="Tester la vitesse internet">
          <Button 
            fullWidth 
            variant="contained" 
            size="large"
            sx={{ 
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              borderRadius: '12px', 
              py: isMobile ? 1.5 : 2, 
              fontWeight: 'bold', 
              boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              border: 'none',
              fontSize: isMobile ? '0.9rem' : '1rem',
              '&:hover': {
                transform: 'translateY(-4px) scale(1.02)',
                boxShadow: '0 20px 40px rgba(59, 130, 246, 0.4)'
              },
              '&:active': {
                transform: 'translateY(-2px) scale(0.98)'
              }
            }}
            startIcon={speedLoading ? <CircularProgress size={20} color="inherit" /> : <CloudDownload size={20} strokeWidth={3} />}
            onClick={() => handleAction('speed')} 
            disabled={loading || speedLoading || dhcpLoading}
          >
            Speed Test
          </Button>
        </Tooltip>
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <Tooltip title="Afficher les appareils connectés">
          <Button 
            fullWidth 
            variant="contained" 
            size="large"
            sx={{ 
              background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
              borderRadius: '12px', 
              py: isMobile ? 1.5 : 2, 
              fontWeight: 'bold', 
              boxShadow: '0 10px 30px rgba(16, 185, 129, 0.3)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              border: 'none',
              fontSize: isMobile ? '0.9rem' : '1rem',
              '&:hover': {
                transform: 'translateY(-4px) scale(1.02)',
                boxShadow: '0 20px 40px rgba(16, 185, 129, 0.4)'
              },
              '&:active': {
                transform: 'translateY(-2px) scale(0.98)'
              }
            }}
            startIcon={dhcpLoading ? <CircularProgress size={20} color="inherit" /> : <Wifi size={20} strokeWidth={3} />}
            onClick={() => handleAction('dhcp')} 
            disabled={loading || speedLoading || dhcpLoading}
          >
            DHCP Table
          </Button>
        </Tooltip>
      </Grid>
    </Grid>
  );

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex', 
      flexDirection: 'column',
      fontFamily: '"Segoe UI", "Roboto", "Oxygen", "Ubuntu", sans-serif',
      py: isMobile ? 2 : 3,
      px: isMobile ? 0.5 : 2,
      width: '100%',
      margin: 0,
      padding: 0
    }}>
      <Box sx={{ 
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        width: '100%'
      }}>
        {/* Main Dashboard Card */}
        <Card sx={{ 
          p: 0,
          borderRadius: isMobile ? '8px' : '16px', 
          boxShadow: '0 30px 60px rgba(0,0,0,0.3)', 
          overflow: 'hidden',
          background: '#ffffff',
          transition: 'all 0.3s ease',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          mx: 'auto',
          width: '100%',
          maxWidth: isMobile ? '100%' : '95%'
        }}>
          
          {/* Premium Header */}
          <Box sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            backgroundAttachment: 'fixed',
            p: isMobile ? 2 : 4,
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1), transparent)',
              pointerEvents: 'none'
            }
          }}>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'relative',
              zIndex: 1
            }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: isMobile ? 1 : 2
              }}>
                <Box sx={{ 
                  p: 1.5, 
                  background: 'rgba(255,255,255,0.25)', 
                  borderRadius: '16px',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Router size={28} color="white" strokeWidth={2.5} />
                </Box>
                <Box>
                  <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ 
                    fontWeight: 900, 
                    letterSpacing: -0.5,
                    mb: 0.25
                  }}>
                    
                  </Typography>
                  <Typography variant="caption" sx={{ 
                    opacity: 0.9,
                    fontSize: isMobile ? '0.7rem' : '0.85rem'
                  }}>
                    Huawei HG520b Admin
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Content */}
          <Box sx={{ p: isMobile ? 2 : 4 }}>
            
            {/* Action Buttons */}
            <Box sx={{ mb: 4 }}>
              <ActionButtons />
            </Box>

            {/* Status Message Card */}
            <Card sx={{ 
              mb: 3, 
              p: isMobile ? 2 : 3,
              background: status === 'error' ? 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)' : 
                         status === 'success' ? 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)' :
                         'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
              border: status === 'error' ? '1px solid #fca5a5' :
                     status === 'success' ? '1px solid #86efac' :
                     '1px solid #d1d5db',
              boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
              transition: 'all 0.3s ease'
            }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: 1.5,
                flexWrap: 'wrap'
              }}>
                {status === 'success' && <CheckCircle2 size={24} color="#16a34a" strokeWidth={2.5} />}
                {status === 'error' && <AlertCircle size={24} color="#dc2626" strokeWidth={2.5} />}
                {status === 'idle' && <Activity size={24} color="#6b7280" strokeWidth={2.5} />}
                <Typography sx={{ 
                  fontWeight: 600, 
                  fontSize: isMobile ? '0.9rem' : '1rem',
                  color: status === 'error' ? '#991b1b' : status === 'success' ? '#166534' : '#374151'
                }}>
                  {msg}
                </Typography>
              </Box>
            </Card>

            {/* Speed Test Display */}
            {!showDhcp && (
              <Fade in={true}>
                <Card sx={{
                  p: isMobile ? 3 : 4,
                  background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  textAlign: 'center',
                  minHeight: isMobile ? '240px' : '280px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  transition: 'all 0.3s ease'
                }}>
                  {speedLoading ? (
                    <Box>
                      <Box sx={{ mb: 2 }}>
                        <CircularProgress 
                          sx={{ color: '#667eea' }}
                          size={isMobile ? 50 : 60}
                        />
                      </Box>
                      <LinearProgress sx={{ 
                        borderRadius: 8, 
                        height: 4, 
                        mb: 2,
                        background: 'linear-gradient(90deg, #e2e8f0 0%, #cbd5e1 50%, #e2e8f0 100%)'
                      }} />
                      <Typography sx={{ 
                        color: '#64748b', 
                        fontSize: isMobile ? '0.9rem' : '1rem', 
                        fontWeight: 500 
                      }}>
                        Test en cours... (10 MB)
                      </Typography>
                    </Box>
                  ) : speed !== null ? (
                    <Box>
                      <Typography sx={{ 
                        fontSize: isMobile ? '0.85rem' : '1rem',
                        color: '#94a3b8',
                        mb: 1,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}>
                        Vitesse Actuelle
                      </Typography>
                      <Typography sx={{ 
                        fontWeight: 900, 
                        fontSize: isMobile ? '3rem' : '4rem',
                        lineHeight: 1,
                        mb: 1,
                        color: getSpeedColor(),
                        textShadow: `0 4px 15px ${getSpeedColor()}40`
                      }}>
                        {speed}
                      </Typography>
                      <Typography variant="body1" sx={{ 
                        letterSpacing: 2, 
                        color: '#64748b', 
                        fontWeight: 700,
                        mb: 2,
                        fontSize: isMobile ? '0.9rem' : '1rem'
                      }}>
                        Mbps
                      </Typography>
                      <Chip 
                        label={getSpeedStatus()} 
                        sx={{ 
                          fontWeight: 700,
                          fontSize: isMobile ? '0.85rem' : '0.95rem',
                          background: getSpeedColor(),
                          color: 'white',
                          px: 2
                        }}
                      />
                      {speedHistory.length > 1 && (
                        <Typography sx={{ 
                          mt: 2, 
                          fontSize: '0.8rem',
                          color: '#94a3b8'
                        }}>
                          Historique: {speedHistory.join(' → ')} Mbps
                        </Typography>
                      )}
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center' }}>
                      <Box sx={{ 
                        opacity: 0.3, 
                        mb: 2,
                        display: 'flex',
                        justifyContent: 'center'
                      }}>
                        <Signal size={isMobile ? 48 : 64} color="#cbd5e1" strokeWidth={1.5} />
                      </Box>
                      <Typography sx={{ 
                        color: '#94a3b8', 
                        fontWeight: 600,
                        fontSize: isMobile ? '0.9rem' : '1rem'
                      }}>
                        Appuyez sur "Speed Test"
                      </Typography>
                    </Box>
                  )}
                </Card>
              </Fade>
            )}

            {/* DHCP Table View */}
            {showDhcp && (
              <Fade in={true}>
                <Box>
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    mb: 2.5,
                    pb: 2,
                    borderBottom: '2px solid #e2e8f0',
                    flexWrap: 'wrap',
                    gap: 1
                  }}>
                    <Box>
                      <Typography variant="h6" sx={{ 
                        fontWeight: 700, 
                        color: '#1e293b', 
                        mb: 0.5,
                        fontSize: isMobile ? '1rem' : '1.25rem'
                      }}>
                        📊 Appareils Connectés
                      </Typography>
                      <Chip 
                        size="small"
                        label={`${dhcpDevices.length} appareil${dhcpDevices.length > 1 ? 's' : ''}`}
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                    <Button 
                      variant="contained"
                      size={isMobile ? 'small' : 'medium'}
                      onClick={() => setShowDhcp(false)}
                      startIcon={<RefreshCw size={18} />}
                      sx={{ 
                        textTransform: 'none', 
                        fontWeight: 600,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)'
                        }
                      }}
                    >
                      Fermer
                    </Button>
                  </Box>

                  {dhcpDevices.length > 0 ? (
                    <TableContainer sx={{ 
                      borderRadius: '12px',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                      border: '1px solid #e2e8f0',
                      overflow: 'hidden'
                    }}>
                      <Table size={isMobile ? 'small' : 'medium'}>
                        <TableHead>
                          <TableRow sx={{ 
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            '& th': {
                              color: 'white',
                              fontWeight: 700,
                              fontSize: isMobile ? '0.85rem' : '0.95rem'
                            }
                          }}>
                            <TableCell sx={{ fontWeight: 700, color: 'white' }}>🖥️ Host</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: 'white' }}>🌐 IP</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: 'white' }}>📱 MAC</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {dhcpDevices.map((device, idx) => (
                            <TableRow 
                              key={idx} 
                              sx={{ 
                                '&:hover': { bgcolor: '#f8fafc' },
                                borderBottom: '1px solid #e2e8f0',
                                transition: 'all 0.2s ease',
                                '&:last-child td': { border: 0 }
                              }}
                            >
                              <TableCell sx={{ 
                                fontSize: isMobile ? '0.8rem' : '0.9rem', 
                                fontWeight: 500,
                                color: '#1e293b'
                              }}>
                                {device.hostName}
                              </TableCell>
                              <TableCell sx={{ 
                                fontSize: isMobile ? '0.75rem' : '0.9rem', 
                                color: '#667eea', 
                                fontFamily: 'monospace',
                                fontWeight: 600
                              }}>
                                {device.ipAddress}
                              </TableCell>
                              <TableCell sx={{ 
                                fontSize: isMobile ? '0.75rem' : '0.85rem', 
                                color: '#64748b', 
                                fontFamily: 'monospace',
                                wordBreak: 'break-all'
                              }}>
                                {device.macAddress}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Card sx={{ 
                      p: 4, 
                      textAlign: 'center', 
                      bgcolor: '#f8fafc',
                      border: '1px dashed #cbd5e1'
                    }}>
                      <Wifi size={48} color="#cbd5e1" style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.5 }} />
                      <Typography sx={{ color: '#94a3b8', fontWeight: 500 }}>
                        Aucun appareil trouvé
                      </Typography>
                    </Card>
                  )}
                </Box>
              </Fade>
            )}

          </Box>

          {/* Footer */}
          <Box sx={{
            background: 'linear-gradient(to right, #f8fafc, #ffffff)',
            p: isMobile ? 1.5 : 2,
            borderTop: '1px solid #e2e8f0',
            textAlign: 'center'
          }}>
            <Typography variant="caption" sx={{ 
              color: '#94a3b8', 
              fontWeight: 500,
              fontSize: isMobile ? '0.7rem' : '0.85rem'
            }}>
              🌐 Modem Manager v2.0 • {new Date().getFullYear()}
            </Typography>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}

export default App;