import { Box, Input, Stack, Button, useColorMode } from "@chakra-ui/react";
import Navbar from "../Navbar";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { colorMode } = useColorMode();
  const bgColor = colorMode === "dark" ? "#1A202C" : "#FFF7F1";
  const tokenString = sessionStorage.getItem("token");
  const userToken = JSON.parse(tokenString);

  useEffect(() => {
    if (userToken) {
      navigate('/');
    }
  }, []);

  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
  };

  const handleKeydown = (event) => {
    if (event.key === "Enter") {
      handleLogin();
    }
  };

  const handleLogin = () => {
    fetch(`http://localhost:8081/users/${username}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.length === 0) {
          setError("Ingen bruker med det brukernavnet");
        } else {
          const userPassword = data[0].Password;
          if (userPassword !== password) {
            setError("Feil passord");
          } else {
            sessionStorage.setItem("token", JSON.stringify(data[0].UserID));
            navigate("/");
          }
        }
      })
      .catch((error) => {
        setError("Feil ved henting av data");
        console.error("Error fetching data:", error);
      });
  };

  return (
    <Box bg={bgColor} minH="100vh">
      <Navbar />

      <Box p="4">
        <h2 style={{ fontSize: "30px", marginLeft: "3%" }}> Logg inn</h2>

        <Stack spacing={3} width="50%" style={{ padding: "30px" }}>
          <Input
            placeholder="brukernavn"
            size="lg"
            value={username}
            onChange={handleUsernameChange}
          />
          <Input
            placeholder="passord"
            type="password"
            size="lg"
            value={password}
            onChange={handlePasswordChange}
            onKeyDown={handleKeydown}
          />
          <Button
            bg="#FFE4C9"
            variant="solid"
            width={{ base: "100%", md: "25%" }}
            fontSize={{ base: "16px", sm: "18px", md: "20px" }}
            color={"black"}
            onClick={handleLogin}
          >
            Logg inn
          </Button>
          <div style={{ fontSize: "20px", color: "red" }}>{error}</div>
          <div style={{ fontSize: "20px" }}>
            Ny bruker? Registrer deg{" "}
            <Link to="../registration" style={{ color: "blue" }}>
              her
            </Link>
          </div>
        </Stack>
      </Box>
    </Box>
  );
}

export default LoginPage;