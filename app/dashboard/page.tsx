import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import UserInfoCard from "@/components/user/UserInfoCard";
import SignOutButton from "@/components/user/SignOutButton";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/");
  }

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        mb={4}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Welcome, {session.user?.name}
          </Typography>
          <Typography color="text.secondary">
            Role: {session.user?.role?.toUpperCase()}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          {session.user?.role === "admin" && (
            <Button href="/admin/users" variant="contained">
              Manage users
            </Button>
          )}
          <SignOutButton />
        </Stack>
      </Stack>
      <UserInfoCard />
    </Container>
  );
}

