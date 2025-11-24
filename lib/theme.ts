import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0f6efd",
    },
    secondary: {
      main: "#4e46e5",
    },
    background: {
      default: "#f5f6fb",
      paper: "#ffffff",
    },
  },
  shape: {
    borderRadius: 12,
  },
});

export default theme;

