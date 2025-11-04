import { Box, Input, Stack, Button, Text, useColorMode } from '@chakra-ui/react';
import Navbar from '../Navbar';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Registration() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nameError, setNameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const { colorMode } = useColorMode();
  const bgColor = colorMode === 'dark' ? '#1A202C' : '#FFF7F1';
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

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
  };

  const isValidPassword = () => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
    if (passwordRegex.test(password) && password === confirmPassword) {
      return true;
    } else {
      setPasswordError('Passord matcher ikke eller følger ikke oppsettet');
      return false;
    }
  };

  const isValidName = async () => {
    const response = await fetch(`http://localhost:8081/users/${username}`);
    const data = await response.json();
    if (data.length !== 0) {
      setNameError('Brukernavnet eksisterer allerede');
      return false;
    } else {
      if (username.length >= 4) {
        return true;
      } else {
        setNameError('Navnet må være minst 4 tegn');
        return false;
      }
    }
  };

  const handleRegistration = async () => {
    setNameError('');
    setPasswordError('');

    const isNameValid = await isValidName();
    if (isNameValid && isValidPassword()) {
      const requestData = {
        UserName: username,
        Password: password,
      };
      fetch('http://localhost:8081/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      })
        .then((response) => response.json())
        .then((data) => {
          console.log('User created successfully:', data);
          navigate('/login');
        })
        .catch((error) => {
          console.error('Error creating user:', error);
        });
    }
  };

  return (
    <Box bg={bgColor}>
      <Navbar />
      <Box p="4" minH="100vh">
        <h2 style={{ fontSize: '30px', marginLeft: '3%' }}> Registrer ny bruker</h2>
        <Stack spacing={3} width="50%" style={{ padding: '30px' }}>
          <Input
            id="name"
            placeholder="brukernavn"
            size="lg"
            value={username}
            onChange={handleUsernameChange}
          />
          <div style={{ fontSize: '14px', color: 'red' }}>{nameError}</div>
          <Input
            id="password"
            placeholder="passord"
            size="lg"
            type="password"
            value={password}
            onChange={handlePasswordChange}
          />
          <Text fontSize="14px" color="#595959" mb="2">
            Passordet må inneholde minst 6 tegn, inkludert en stor bokstav, en
            liten bokstav og et tall.
          </Text>
          <Input
            placeholder="bekreft passord"
            size="lg"
            type="password"
            value={confirmPassword}
            onChange={handleConfirmPasswordChange}
          />
          <div style={{ fontSize: '14px', color: 'red' }}>{passwordError}</div>
          <Button
            bg="#FFE4C9"
            variant="solid"
            width={{ base: "100%", sm: "50%",md: "30%" }} 
            fontSize={{ base: "16px", sm: "18px", md: "20px" }} 
            color={'black'}
            onClick={handleRegistration}
          >
            Registrer deg
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

export default Registration;