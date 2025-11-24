import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Container, Stack, Typography } from "@mui/material";
import SignOutButton from "@/components/user/SignOutButton";
import UserManagementPanel from "@/components/admin/UserManagementPanel";

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/");
  }

  if (session.user?.role !== "admin") {
    redirect("/dashboard");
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
        <div>
          <Typography variant="h4" component="h1">
            User management
          </Typography>
          <Typography color="text.secondary">
            Onboard, update, or deactivate portal accounts.
          </Typography>
        </div>
        <SignOutButton />
      </Stack>
      <UserManagementPanel />
    </Container>
  );
}

