import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  colors: {
    // Define your color scheme for light mode
    // Example:
    // primary: "#319795",
    // secondary: "#805ad5",

    // Define your color scheme for dark mode
    // Example:
    // primary: "#38b2ac",
    // secondary: "#9f7aea",
  },
  config: {
    initialColorMode: "light",
    useSystemColorMode: true,
  },
});

export default theme;