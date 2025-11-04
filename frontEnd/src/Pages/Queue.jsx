import React, { useState, useEffect } from 'react';
import ActivityCard from '../ActivityCard';
import { useNavigate } from 'react-router-dom';
import { Box, useColorMode, Flex, Heading } from '@chakra-ui/react';
import Navbar from '../Navbar';
import Carousel from 'react-elastic-carousel';
import { useLocation } from 'react-router-dom';

const Queue = () => {
  const [activityList, setActivityList] = useState([]);
  const [title, setTitle] = useState(null);
  const { colorMode } = useColorMode();
  const bgColor = colorMode === 'dark' ? '#1A202C' : '#FFF7F1';
  const navigate = useNavigate();
  const location = useLocation();
  const queueID = location.pathname.includes('/queue/') ? location.pathname.split('/queue/')[1] : null;
  const userID = location.pathname.includes('/favorites/') ? location.pathname.split('/favorites/')[1] : null;

  useEffect(() => {
    if (queueID) {
      fetch(`http://localhost:8081/queues/queue/${queueID}`)
        .then((res) => res.json())
        .then((data) => setTitle(data[0].Title))
        .catch((err) => console.log(err));

      fetch(`http://localhost:8081/queues/activities/${queueID}`)
        .then((res) => res.json())
        .then((data) => setActivityList(data))
        .catch((err) => console.log(err));
    } else if (userID) {
      setTitle("Favoritter")
      fetch(`http://localhost:8081/favorites/user/${userID}`)
        .then((res) => res.json())
        .then((data) => setActivityList(data))
        .catch((err) => console.log(err));
    }
  }, []);

  if (!title) {
    return (
      <Box bg={bgColor} minH="100vh">
        <Navbar />
        <Heading as="h2" size="lg" mb="2" align="center">
          Ingen kø funnet
        </Heading>
      </Box>
    );
  }

  if (activityList.length === 0) {
    return (
      <Box bg={bgColor} minH="100vh">
        <Navbar />
        <Heading as="h2" size="lg" mb="2" align="center">
          Ingen aktiviteter i {title}
        </Heading>
      </Box>
    );
  }

  function chooseActivityForDisplay(activityID) {
    sessionStorage.setItem('past', JSON.stringify(3));
    sessionStorage.setItem('queue', JSON.stringify(queueID));
    navigate(`/activity/${activityID}`);
  }

  const breakPoints = [
    { width: 1, itemsToShow: 1 },
    { width: 550, itemsToShow: 2 },
    { width: 768, itemsToShow: 3 },
    { width: 1200, itemsToShow: 3 },
  ];

  return (
    <Box bg={bgColor} minH="100vh">
      <Navbar />
      <Heading as="h2" size="lg" mb="2" align="center">
        {title}
      </Heading>
      <Flex direction="row" wrap="nowrap" justify="center" align="center" mt="4rem">
        <Flex mt="4" justify="space-between" w="70%" align="center">
          <Carousel
            itemsToShow={3}
            breakPoints={breakPoints}
            enableSwipe={false}
          >
            {activityList.map((activity, index) => (
              <ActivityCard
                key={index}
                activity={activity}
                chooseActivityForDisplay={chooseActivityForDisplay}
              />
            ))}
          </Carousel>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Queue;