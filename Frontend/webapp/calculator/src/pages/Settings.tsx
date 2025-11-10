import React, { useState, useEffect } from "react";
import SendIcon from "@mui/icons-material/Send"; // en haut du fichier
import {
  Box,
  Paper,
  Typography,
  Switch,
  FormControlLabel,
  Divider,
  TextField,
  Button,
  Avatar,
  IconButton,
  Alert,
  Snackbar,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
} from "@mui/material";
import {
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  Notifications as NotificationsIcon,
  Language as LanguageIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  ForwardToInbox as ForwardToInboxIcon,
  SupportAgent as SupportAgentIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import api from "../services/api";
import { sendContactMessage } from "../services/api";

const Settings: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(theme === "dark");

  // User profile states
  const [userProfile, setUserProfile] = useState({
    name: "",
    email: "",
    avatar: null as string | null,
  });

  // Password change states
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Settings states
  const [settings, setSettings] = useState({
    notifications: true,
    emailNotifications: true,
    language: "en",
  });

  // UI states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  useEffect(() => {
    setIsDarkMode(theme === "dark");
    fetchUserProfile();
  }, [theme]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await api.get("/auth/profile");
      const userData = response.data as {
        username?: string;
        name?: string;
        email?: string;
        avatar?: string;
      };
      setUserProfile({
        name: userData.username || userData.name || "User",
        email: userData.email || "",
        avatar: userData.avatar || null,
      });
    } catch (error) {
      console.error("Error fetching user profile:", error);
      // Fallback en cas d'erreur
      setUserProfile({
        name: "User",
        email: "user@example.com",
        avatar: null,
      });
    }
  };

  const handleThemeToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newTheme = event.target.checked ? "dark" : "light";
    setIsDarkMode(event.target.checked);
    setTheme(newTheme);
  };

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await api.put("/auth/profile", {
        username: userProfile.name,
        email: userProfile.email,
      });

      setIsEditingProfile(false);
      setSnackbar({
        open: true,
        message: "Profile updated successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      setSnackbar({
        open: true,
        message: "Failed to update profile",
        severity: "error",
      });
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setSnackbar({
        open: true,
        message: "Passwords do not match!",
        severity: "error",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await api.put("/auth/change-password", {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setIsChangingPassword(false);
      setSnackbar({
        open: true,
        message: "Password changed successfully!",
        severity: "success",
      });
    } catch (error: any) {
      console.error("Error changing password:", error);
      const errorMessage =
        error.response?.data?.detail || "Failed to change password";
      setSnackbar({ open: true, message: errorMessage, severity: "error" });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // Contact form states
  const [contact, setContact] = useState({
    name: "",
    email: "",
    message: "",
  });
  const handleSendMessage = async () => {
    if (!contact.name || !contact.email || !contact.message) {
      setSnackbar({
        open: true,
        message: "Please fill in all fields.",
        severity: "error",
      });
      return;
    }

    try {
      await sendContactMessage(contact);
      setContact({ name: "", email: "", message: "" });
      setSnackbar({
        open: true,
        message: "Message sent successfully!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error sending message:", error);
      setSnackbar({
        open: true,
        message: "Failed to send message.",
        severity: "error",
      });
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: 3,
        backgroundColor: (theme) =>
          theme.palette.mode === "light"
            ? "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(250, 250, 250, 0.9) 100%)"
            : "linear-gradient(135deg, rgba(26, 26, 26, 0.8) 0%, rgba(30, 30, 30, 0.6) 100%)",

        "& *": {
          color: (theme) =>
            theme.palette.mode === "light"
              ? "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(250, 250, 250, 0.9) 100%)"
              : "linear-gradient(135deg, rgba(26, 26, 26, 0.8) 0%, rgba(30, 30, 30, 0.6) 100%)",
        },
      }}
    >
      <Typography
        variant="h4"
        sx={{
          color: (theme) =>
            theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
          mb: 4,
          fontWeight: 600,
        }}
      >
        Settings
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 3,
        }}
      >
        {/* Profile Section */}
        <Box sx={{ flex: 1 }}>
          <Card
            sx={{
              height: "100%",
              backgroundColor: (theme) =>
                theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
              border: (theme) =>
                `1px solid ${
                  theme.palette.mode === "light" ? "#E5E7EB" : "#374151"
                }`,
              "& .MuiCard-root": {
                backgroundColor: (theme) =>
                  theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <PersonIcon
                  sx={{
                    color: (theme) =>
                      theme.palette.mode === "light" ? "#983744" : "#F9FAFB",
                    mr: 1,
                  }}
                />
                <Typography
                  variant="h6"
                  sx={{
                    color: (theme) =>
                      theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                    fontWeight: 600,
                  }}
                >
                  Profile Information
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: "#983744",
                    mr: 2,
                    fontSize: "2rem",
                  }}
                >
                  {userProfile.name.charAt(0)}
                </Avatar>
                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                      fontWeight: 600,
                    }}
                  >
                    {userProfile.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#6B7280" : "#9CA3AF",
                    }}
                  >
                    {userProfile.email}
                  </Typography>
                </Box>
              </Box>

              {isEditingProfile ? (
                <Box>
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={userProfile.name}
                    onChange={(e) =>
                      setUserProfile((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    sx={{
                      mb: 2,
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#f0f0f0"
                            : "#464444ff",
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#111827"
                            : "#F9FAFB",
                      },
                      "& .MuiInputLabel-root": {
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#6B7280"
                            : "#9CA3AF",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#D1D5DB"
                            : "#4B5563",
                      },
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={userProfile.email}
                    onChange={(e) =>
                      setUserProfile((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    sx={{
                      mb: 2,
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#f0f0f0"
                            : "#464444ff",
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#111827"
                            : "#F9FAFB",
                      },
                      "& .MuiInputLabel-root": {
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#6B7280"
                            : "#9CA3AF",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#D1D5DB"
                            : "#4B5563",
                      },
                    }}
                  />
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                      variant="contained"
                      startIcon={<CheckIcon />}
                      onClick={handleSaveProfile}
                      sx={{
                        bgcolor: "#983744",
                        color: "white",
                        "&:hover": { bgcolor: "#7A2F3A" },
                      }}
                    >
                      Save
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<CloseIcon />}
                      onClick={() => setIsEditingProfile(false)}
                      sx={{
                        borderColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#D1D5DB"
                            : "#4B5563",
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#374151"
                            : "#F9FAFB",
                        "&:hover": {
                          borderColor: (theme) =>
                            theme.palette.mode === "light"
                              ? "#9CA3AF"
                              : "#6B7280",
                          backgroundColor: (theme) =>
                            theme.palette.mode === "light"
                              ? "#F9FAFB"
                              : "#374151",
                        },
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => setIsEditingProfile(true)}
                  sx={{
                    width: "100%",
                    borderColor: (theme) =>
                      theme.palette.mode === "light" ? "#D1D5DB" : "#4B5563",
                    color: (theme) =>
                      theme.palette.mode === "light" ? "#374151" : "#F9FAFB",
                    "&:hover": {
                      borderColor: (theme) =>
                        theme.palette.mode === "light" ? "#9CA3AF" : "#6B7280",
                      backgroundColor: (theme) =>
                        theme.palette.mode === "light" ? "#F9FAFB" : "#374151",
                    },
                  }}
                >
                  Edit Profile
                </Button>
              )}
            </CardContent>
          </Card>
        </Box>

        {/* Security Section */}
        <Box sx={{ flex: 1 }}>
          <Card
            sx={{
              height: "100%",
              backgroundColor: (theme) =>
                theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
              border: (theme) =>
                `1px solid ${
                  theme.palette.mode === "light" ? "#E5E7EB" : "#374151"
                }`,
              "& .MuiCard-root": {
                backgroundColor: (theme) =>
                  theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <LockIcon
                  sx={{
                    color: (theme) =>
                      theme.palette.mode === "light" ? "#983744" : "#F9FAFB",
                    mr: 1,
                  }}
                />
                <Typography
                  variant="h6"
                  sx={{
                    color: (theme) =>
                      theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                    fontWeight: 600,
                  }}
                >
                  Security
                </Typography>
              </Box>

              {isChangingPassword ? (
                <Box>
                  <TextField
                    fullWidth
                    label="Current Password"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    sx={{
                      mb: 2,
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#f0f0f0"
                            : "#464444ff",
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#111827"
                            : "#F9FAFB",
                      },
                      "& .MuiInputLabel-root": {
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#6B7280"
                            : "#9CA3AF",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#D1D5DB"
                            : "#4B5563",
                      },
                    }}
                  />
                  <TextField
                    fullWidth
                    label="New Password"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    sx={{
                      mb: 2,
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#f0f0f0"
                            : "#464444ff",
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#111827"
                            : "#F9FAFB",
                      },
                      "& .MuiInputLabel-root": {
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#6B7280"
                            : "#9CA3AF",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#D1D5DB"
                            : "#4B5563",
                      },
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Confirm New Password"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    sx={{
                      mb: 2,
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#f0f0f0"
                            : "#464444ff",
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#111827"
                            : "#F9FAFB",
                      },
                      "& .MuiInputLabel-root": {
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#6B7280"
                            : "#9CA3AF",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#D1D5DB"
                            : "#4B5563",
                      },
                    }}
                  />
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                      variant="contained"
                      startIcon={<CheckIcon />}
                      onClick={handleChangePassword}
                      sx={{
                        bgcolor: "#983744",
                        color: "white",
                        "&:hover": { bgcolor: "#7A2F3A" },
                      }}
                    >
                      Change Password
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<CloseIcon />}
                      onClick={() => setIsChangingPassword(false)}
                      sx={{
                        borderColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#D1D5DB"
                            : "#4B5563",
                        color: (theme) =>
                          theme.palette.mode === "light"
                            ? "#374151"
                            : "#F9FAFB",
                        "&:hover": {
                          borderColor: (theme) =>
                            theme.palette.mode === "light"
                              ? "#9CA3AF"
                              : "#6B7280",
                          backgroundColor: (theme) =>
                            theme.palette.mode === "light"
                              ? "#F9FAFB"
                              : "#374151",
                        },
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Button
                    variant="outlined"
                    startIcon={<LockIcon />}
                    onClick={() => setIsChangingPassword(true)}
                    sx={{
                      width: "100%",
                      mb: 2,
                      borderColor: (theme) =>
                        theme.palette.mode === "light" ? "#D1D5DB" : "#4B5563",
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#374151" : "#F9FAFB",
                      "&:hover": {
                        borderColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#9CA3AF"
                            : "#6B7280",
                        backgroundColor: (theme) =>
                          theme.palette.mode === "light"
                            ? "#F9FAFB"
                            : "#374151",
                      },
                    }}
                  >
                    Change Password
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleLogout}
                    sx={{
                      width: "100%",
                      bgcolor: "#983744",
                      color: "white",
                      "&:hover": {
                        bgcolor: "#7A2F3A",
                      },
                    }}
                  >
                    Sign Out
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Box sx={{ mt: 3 }}>
        {/* Preferences Section */}
        <Card
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
            border: (theme) =>
              `1px solid ${
                theme.palette.mode === "light" ? "#E5E7EB" : "#374151"
              }`,
            "& .MuiCard-root": {
              backgroundColor: (theme) =>
                theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
            },
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
              <NotificationsIcon
                sx={{
                  color: (theme) =>
                    theme.palette.mode === "light" ? "#983744" : "#F9FAFB",
                  mr: 1,
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  color: (theme) =>
                    theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                  fontWeight: 600,
                }}
              >
                Preferences
              </Typography>
            </Box>

            <List>
              <ListItem>
                <ListItemIcon>
                  {isDarkMode ? (
                    <DarkModeIcon sx={{ color: "#983744" }} />
                  ) : (
                    <LightModeIcon sx={{ color: "#983744" }} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary="Theme"
                  secondary={isDarkMode ? "Dark Mode" : "Light Mode"}
                  primaryTypographyProps={{
                    sx: {
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                    },
                  }}
                  secondaryTypographyProps={{
                    sx: {
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#6B7280" : "#9CA3AF",
                    },
                  }}
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={isDarkMode}
                    onChange={handleThemeToggle}
                    sx={{
                      "& .MuiSwitch-switchBase.Mui-checked": {
                        color: "#983744",
                      },
                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                        {
                          backgroundColor: "#983744",
                        },
                    }}
                  />
                </ListItemSecondaryAction>
              </ListItem>

              <ListItem>
                <ListItemIcon>
                  <NotificationsIcon sx={{ color: "#983744" }} />
                </ListItemIcon>
                <ListItemText
                  primary="Push Notifications"
                  secondary="Receive notifications for calculations"
                  primaryTypographyProps={{
                    sx: {
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                    },
                  }}
                  secondaryTypographyProps={{
                    sx: {
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#6B7280" : "#9CA3AF",
                    },
                  }}
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={settings.notifications}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        notifications: e.target.checked,
                      }))
                    }
                    sx={{
                      "& .MuiSwitch-switchBase.Mui-checked": {
                        color: "#983744",
                      },
                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                        {
                          backgroundColor: "#983744",
                        },
                    }}
                  />
                </ListItemSecondaryAction>
              </ListItem>

              <ListItem>
                <ListItemIcon>
                  <EmailIcon sx={{ color: "#983744" }} />
                </ListItemIcon>
                <ListItemText
                  primary="Email Notifications"
                  secondary="Receive email updates"
                  primaryTypographyProps={{
                    sx: {
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                    },
                  }}
                  secondaryTypographyProps={{
                    sx: {
                      color: (theme) =>
                        theme.palette.mode === "light" ? "#6B7280" : "#9CA3AF",
                    },
                  }}
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={settings.emailNotifications}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        emailNotifications: e.target.checked,
                      }))
                    }
                    sx={{
                      "& .MuiSwitch-switchBase.Mui-checked": {
                        color: "#983744",
                      },
                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                        {
                          backgroundColor: "#983744",
                        },
                    }}
                  />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ mt: 3 }}>
        {/* --- Section 1 : Envoyer via page email --- */}
        {/* <Card sx={{ mb: 3, p: 2 }}> */}
        <Card
          sx={{
            height: "100%",
            backgroundColor: (theme) =>
              theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
            border: (theme) =>
              `1px solid ${
                theme.palette.mode === "light" ? "#E5E7EB" : "#374151"
              }`,
            "& .MuiCard-root": {
              backgroundColor: (theme) =>
                theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
            },
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
              <ForwardToInboxIcon
                sx={{
                  color: (theme) =>
                    theme.palette.mode === "light" ? "#983744" : "#F9FAFB",
                  mr: 1,
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  color: (theme) =>
                    theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                  fontWeight: 600,
                }}
              >
                Send Email Directly
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Click below to send an email via your email provider.
            </Typography>
            <Button
              variant="contained"
              onClick={() =>
                window.open("mailto:support@example.com", "_blank")
              }
              sx={{
                width: "20%",
                bgcolor: "#983744",
                color: "white",
                "&:hover": {
                  bgcolor: "#7A2F3A",
                },
              }}
            >
              Open Email
            </Button>
          </CardContent>
        </Card>
      </Box>
      <Box sx={{ mt: 3 }}>
        {/* --- Section 2 : Formulaire interne --- */}
        <Card
          sx={{
            height: "100%",
            backgroundColor: (theme) =>
              theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
            border: (theme) =>
              `1px solid ${
                theme.palette.mode === "light" ? "#E5E7EB" : "#374151"
              }`,
            "& .MuiCard-root": {
              backgroundColor: (theme) =>
                theme.palette.mode === "light" ? "#ffffff" : "#1d1b20",
            },
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
              <SupportAgentIcon
                sx={{
                  color: (theme) =>
                    theme.palette.mode === "light" ? "#983744" : "#F9FAFB",
                  mr: 1,
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  color: (theme) =>
                    theme.palette.mode === "light" ? "#111827" : "#F9FAFB",
                  fontWeight: 600,
                }}
              >
                Contact Us (Internal Form)
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ mb: 2 }}>
              This feature is coming soon. You will be able to send messages
              directly to our system without using your email client.
            </Typography>

            {/*Open to the future if we get email backend working*/}
            {/* <TextField
            fullWidth
            label="Your Name"
            value={contact.name}
            onChange={(e) =>
              setContact((prev) => ({ ...prev, name: e.target.value }))
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Your Email"
            value={contact.email}
            onChange={(e) =>
              setContact((prev) => ({ ...prev, email: e.target.value }))
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Message"
            multiline
            rows={4}
            value={contact.message}
            onChange={(e) =>
              setContact((prev) => ({ ...prev, message: e.target.value }))
            }
            sx={{ mb: 2 }}
          /> */}
            {/* <Button
            variant="contained"
            startIcon={<SendIcon />}
            onClick={handleSendMessage}
            sx={{
              bgcolor: "#983744",
              color: "white",
              "&:hover": { bgcolor: "#7A2F3A" },
            }}
          >
            Send Message
          </Button> */}
          </CardContent>
        </Card>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Settings;
