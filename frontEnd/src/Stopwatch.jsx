import React, { useState, useEffect } from "react";
import {
  Box,
  Text,
  Button,
  Input,
  InputGroup,
  InputRightElement,
  Center,
} from "@chakra-ui/react";

function Stopwatch() {
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [inputTimeMinutes, setInputTimeMinutes] = useState("");
  const [inputTimeSeconds, setInputTimeSeconds] = useState("");

  useEffect(() => {
    let intervalId;

    if (isRunning && time > 0) {
      intervalId = setInterval(() => {
        setTime((prevTime) => prevTime - 1);
      }, 1000);
    } else {
      clearInterval(intervalId);
      setIsRunning(false);
    }

    return () => clearInterval(intervalId);
  }, [isRunning, time]);

  const handleStartStop = () => {
    if (time > 0) {
      setIsRunning((prevState) => !prevState);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
  };

  const handleMinutesChange = (event) => {
    const inputValue = event.target.value;
    setInputTimeMinutes(inputValue);
  };

  const handleSecondsChange = (event) => {
    const inputValue = event.target.value;
    setInputTimeSeconds(inputValue);
  };

  const handleSetTime = () => {
    const parsedMinutes = parseInt(inputTimeMinutes, 10) || 0;
    const parsedSeconds = parseInt(inputTimeSeconds, 10) || 0;

    const totalSeconds = parsedMinutes * 60 + parsedSeconds;
    setTime(totalSeconds);
    setInputTimeMinutes("");
    setInputTimeSeconds("");
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes < 10 ? "0" + minutes : minutes}:${
      seconds < 10 ? "0" + seconds : seconds
    }`;
  };

  return (
    <Center>
      <Box textAlign="center" mt={4} padding={5}>
        <Text fontSize="2xl">{formatTime(time)}</Text>
        <Button onClick={handleStartStop} mt={2} color={isRunning ? "#E78895" : "#53b183"}>
          {isRunning ? "Stopp" : "Start"}
        </Button>
        <Button onClick={handleReset} mt={2} ml={2}>
          Nullstill
        </Button>
        <InputGroup mt={4} maxWidth={"15rem"}>
          <Input
            type="number"
            placeholder="Min"
            onChange={handleMinutesChange}
            value={inputTimeMinutes}
          />
          <Input
            left="1rem"
            type="number"
            placeholder="Sec"
            onChange={handleSecondsChange}
            value={inputTimeSeconds}
          />
          <InputRightElement width="4.5rem" left="16rem">
            <Button h="1.75rem" size="sm" onClick={handleSetTime}>
              Set
            </Button>
          </InputRightElement>
        </InputGroup>
      </Box>
    </Center>
  );
}

export default Stopwatch;