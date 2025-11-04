import { Flex, Heading, Link, Center, Image, useColorMode, Button, IconButton, Icon } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { FaSun, FaMoon } from "react-icons/fa";
import Logo from './assets/logo.png';

function Navbar() {
  const { colorMode, toggleColorMode } = useColorMode();
  const isDarkMode = colorMode === 'dark';
  const bgColor = isDarkMode ? '#2D3748' : '#BED1CF';
  const textColor = isDarkMode ? '#FFF' : '#595959';
  const altColor = '#595959';

  function logOut() {
    sessionStorage.removeItem('token');
  }

  const tokenString = sessionStorage.getItem('token');

  if (tokenString) {
    return (
      <Flex
        as="nav"
        align="center"
        justify="space-between"
        padding="1rem"
        bg={bgColor}
        mb="4rem"
        h="100px"
      >
        <Image p="0" h="100%" src={Logo} alt="icebreaker logo" />

        <Center position="absolute" left="50%" transform="translateX(-50%)">
          <Link
            as={RouterLink}
            to="/"
            _hover={{ textDecoration: "none" }}
            textAlign={"center"}
          >
            <Heading
              size="lg"
              color={textColor}
            >
              icebreaker
            </Heading>
          </Link>
        </Center>

        <Center>
          <Link
            bg="#FFE4C9"
            as={RouterLink}
            to="/newactivity"
            justifyContent="center"
            padding="0.5rem 1rem"
            _hover={{ textDecoration: "none" }}
            color={altColor}
            size="md"
            borderRadius="10px"
            margin="2"
          >
            Ny aktivitet
          </Link>

          <Link
            bg="#FFE4C9"
            as={RouterLink}
            to="/mypage"
            justifyContent="center"
            padding="0.5rem 1rem"
            _hover={{ textDecoration: "none" }}
            color={altColor}
            size="md"
            borderRadius="10px"
            margin="2"
          >
            Min Side
          </Link>

          <Link
            bg="#FFE4C9"
            as={RouterLink}
            to="/"
            justifyContent="center"
            padding="0.5rem 1rem"
            _hover={{ textDecoration: "none" }}
            _focus={{ boxShadow: "0px 0px 0px 3px rgba(0, 0, 0, 0.2)" }}
            color={altColor}
            size="md"
            borderRadius="10px"
            margin="2"
            onClick={logOut}
          >
            Logg ut
          </Link>

          {/* Toggle light/dark mode */}
          <IconButton
            aria-label="Toggle dark/light mode"
            icon={isDarkMode ? <Icon as={FaSun} /> : <Icon as={FaMoon} />}
            onClick={toggleColorMode}
            bg="transparent"
            color={textColor}
            size="md"
            margin="2"
          />
        </Center>
      </Flex>
    );
  } else {
    return (
      <Flex
        as="nav"
        align="center"
        justify="space-between"
        padding="1rem"
        bg={bgColor}
        mb="4rem"
        h="100px"
      >
        <Image p="0" h="100%" src={Logo} alt="icebreaker logo" />

        <Center position="absolute" left="50%" transform="translateX(-50%)">
          <Link
            as={RouterLink}
            to="/"
            _hover={{ textDecoration: "none" }}
            textAlign={"center"}
          >
            <Heading
              size="lg"
              color={textColor}
            >
              icebreaker
            </Heading>
          </Link>
        </Center>

        <Center h="100%">
          <Link
            bg="#FFE4C9"
            as={RouterLink}
            to="/login"
            justifyContent="center"
            padding="0.5rem 1rem"
            _hover={{ textDecoration: "none" }}
            color={altColor}
            size="md"
            borderRadius="10px"
            margin="2"
          >
            Ny aktivitet
          </Link>

          <Link
            bg="#FFE4C9"
            as={RouterLink}
            to="/login"
            justifyContent="center"
            padding="0.5rem 1rem"
            _hover={{ textDecoration: "none" }}
            _focus={{ boxShadow: "0px 0px 0px 3px rgba(0, 0, 0, 0.2)" }}
            color={altColor}
            size="md"
            borderRadius="10px"
          >
            Logg inn
          </Link>

          {/* Toggle light/dark mode */}
          <IconButton
            aria-label="Toggle dark/light mode"
            icon={isDarkMode ? <Icon as={FaSun} /> : <Icon as={FaMoon} />}
            onClick={toggleColorMode}
            bg="transparent"
            color={textColor}
            size="md"
            margin="2"
          />
        </Center>
      </Flex>
    );
  }
}

export default Navbar;