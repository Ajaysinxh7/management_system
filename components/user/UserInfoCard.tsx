"use client";

import useSWR from "swr";
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to load profile");
  }
  return res.json();
};

export default function UserInfoCard() {
  const { data, error, isLoading } = useSWR("/api/profile", fetcher, {
    refreshInterval: 30_000,
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <CircularProgress size={20} />
            <Typography variant="body2">Loading your profile...</Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert severity="error">Unable to load profile. Please refresh.</Alert>
    );
  }

  const user = data?.data;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Welcome back, {user?.name}
        </Typography>
        <Box>
          <Typography color="text.secondary">Email</Typography>
          <Typography>{user?.email}</Typography>
        </Box>
        <Box mt={2}>
          <Typography color="text.secondary">Role</Typography>
          <Typography textTransform="capitalize">{user?.role}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

