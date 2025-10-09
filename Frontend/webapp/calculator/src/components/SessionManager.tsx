import React, { useEffect, useState } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const SESSION_TIMEOUT = 600 * 1000; // 10 minute
const WARNING_BEFORE_TIMEOUT = 300 * 1000; // Show warning 5 minutes before timeout

interface SessionManagerProps {
  isAuthenticated: boolean;
}

const SessionManager: React.FC<SessionManagerProps> = ({ isAuthenticated }) => {
  const navigate = useNavigate();
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());

  const resetTimer = () => {
    setLastActivity(Date.now());
    setShowTimeoutWarning(false);
  };

  const handleLogout = () => {
    // Clear all session related data
    localStorage.removeItem('token');
    localStorage.removeItem('savedParameters');
    setShowTimeoutWarning(false);
    setLastActivity(0);
    navigate('/login');
  };

  const handleStayConnected = () => {
    resetTimer();
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    const activityHandler = () => {
      if (!showTimeoutWarning) { // Only reset timer if warning dialog is not shown
        resetTimer();
      }
    };

    // Monitor user activity
    window.addEventListener('mousemove', activityHandler);
    window.addEventListener('keypress', activityHandler);
    window.addEventListener('click', activityHandler);

    const checkInterval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastActivity = now - lastActivity;

      if (timeSinceLastActivity >= SESSION_TIMEOUT) {
        handleLogout();
      } else if (timeSinceLastActivity >= SESSION_TIMEOUT - WARNING_BEFORE_TIMEOUT) {
        setShowTimeoutWarning(true);
      }
    }, 1000);

    return () => {
      window.removeEventListener('mousemove', activityHandler);
      window.removeEventListener('keypress', activityHandler);
      window.removeEventListener('click', activityHandler);
      clearInterval(checkInterval);
    };
  }, [isAuthenticated, lastActivity, navigate, showTimeoutWarning]);

  return (
    <Dialog 
      open={showTimeoutWarning} 
      onClose={(event, reason) => {
        // Prevent dialog from closing when clicking outside or pressing escape
        if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
          return;
        }
      }}
      disableEscapeKeyDown
    >
      <DialogTitle>Session Expiring Soon</DialogTitle>
      <DialogContent>
        You have been inactive for more than 5 minutes. 
        Would you like to continue your session?
      </DialogContent>
      <DialogActions>
        <Button onClick={handleLogout} color="error">
          Logout
        </Button>
        <Button onClick={handleStayConnected} color="primary" autoFocus>
          Continue Session
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SessionManager; 