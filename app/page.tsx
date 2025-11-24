import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Box, Container, Typography } from "@mui/material";
import LoginForm from "@/components/auth/LoginForm";
import { authOptions } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) {
    redirect("/dashboard");
  }

  return (
    <Container
      maxWidth="lg"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Box
        display="grid"
        gridTemplateColumns={{ xs: "1fr", md: "1fr 1fr" }}
        gap={6}
        alignItems="center"
      >
        <Box>
          <Typography variant="overline" color="text.secondary">
            College Management System
          </Typography>
          <Typography variant="h3" component="h1" gutterBottom mt={2}>
            Sign in to manage academics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Students, teachers, and admins share a single secure portal. RBAC
            ensures everyone sees the right information and nothing more.
          </Typography>
        </Box>
        <LoginForm />
      </Box>
    </Container>
  );
}
