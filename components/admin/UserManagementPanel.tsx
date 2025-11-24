"use client";

import useSWR from "swr";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  IconButton,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import Grid2 from "@mui/material/Unstable_Grid2";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useState } from "react";
import { USER_ROLES } from "@/lib/roles";

interface UserRecord {
  _id: string;
  name: string;
  email: string;
  role: string;
}

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }
  return res.json();
};

const defaultForm = {
  name: "",
  email: "",
  password: "",
  role: "student",
};

export default function UserManagementPanel() {
  const { data, error, isLoading, mutate } = useSWR("/api/users", fetcher);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; message: string } | null>(null);

  const users: UserRecord[] = data?.data ?? [];

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
  };

  const handleChange = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const payload = {
      name: form.name,
      email: form.email,
      role: form.role,
      ...(form.password ? { password: form.password } : {}),
    };

    const url = editingId ? `/api/users/${editingId}` : "/api/users";
    const method = editingId ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    setSubmitting(false);

    if (!response.ok) {
      setFeedback({ type: "error", message: result.message || "Action failed" });
      return;
    }

    setFeedback({ type: "success", message: result.message });
    resetForm();
    mutate();
  };

  const handleEdit = (user: UserRecord) => {
    setEditingId(user._id);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      password: "",
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this user?")) return;
    setFeedback(null);
    const response = await fetch(`/api/users/${id}`, {
      method: "DELETE",
    });
    const result = await response.json();
    if (!response.ok) {
      setFeedback({ type: "error", message: result.message || "Delete failed" });
      return;
    }
    setFeedback({ type: "success", message: "User deleted" });
    mutate();
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardHeader
          title={editingId ? "Update user" : "Create new user"}
          subheader="Admins can onboard students, teachers, and more admins."
        />
        <CardContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Grid2 container spacing={2}>
              <Grid2 size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Full name"
                  required
                  fullWidth
                  value={form.name}
                  onChange={(event) => handleChange("name", event.target.value)}
                />
              </Grid2>
              <Grid2 size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Email"
                  type="email"
                  required
                  fullWidth
                  value={form.email}
                  onChange={(event) => handleChange("email", event.target.value)}
                />
              </Grid2>
              <Grid2 size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Password"
                  type="password"
                  required={!editingId}
                  fullWidth
                  helperText={
                    editingId ? "Leave blank to keep the existing password" : ""
                  }
                  value={form.password}
                  onChange={(event) =>
                    handleChange("password", event.target.value)
                  }
                />
              </Grid2>
              <Grid2 size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Role"
                  select
                  fullWidth
                  value={form.role}
                  onChange={(event) => handleChange("role", event.target.value)}
                >
                  {USER_ROLES.map((role) => (
                    <MenuItem key={role} value={role}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid2>
            </Grid2>
            <Stack direction="row" spacing={2} mt={3}>
              <Button type="submit" variant="contained" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : editingId
                  ? "Update user"
                  : "Create user"}
              </Button>
              {editingId && (
                <Button onClick={resetForm} color="inherit">
                  Cancel
                </Button>
              )}
            </Stack>
          </Box>
          {feedback && (
            <Box mt={2}>
              <Alert severity={feedback.type}>{feedback.message}</Alert>
            </Box>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Directory" subheader="Current users in the system" />
        <CardContent>
          {isLoading && <Typography>Loading users...</Typography>}
          {error && (
            <Alert severity="error">Unable to load users. Refresh the page.</Alert>
          )}
          {!isLoading && !error && (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        color={
                          user.role === "admin"
                            ? "secondary"
                            : user.role === "teacher"
                            ? "primary"
                            : "default"
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleEdit(user)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => handleDelete(user._id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Typography variant="body2" color="text.secondary">
                        No users created yet.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}

