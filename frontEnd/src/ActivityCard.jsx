import {
  Card,
  CardHeader,
  Flex,
  Box,
  Heading,
  Image,
  CardBody,
  Text,
  IconButton,
} from "@chakra-ui/react";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import Picture1 from "./assets/Picture1.png";
import Picture2 from "./assets/Picture2.png";
import Picture3 from "./assets/Picture3.png";
import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import { HamburgerIcon } from '@chakra-ui/icons';
//import { useColorMode } from "@chakra-ui/react";
//import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
//import { faThumbsUp, faThumbsUp as faThumbsUpOutline } from '@fortawesome/free-solid-svg-icons';

function ActivityCard({ activity, chooseActivityForDisplay }) {
  if (!activity) {
    return null;
  }
  //const { colorMode } = useColorMode();
  //const isDarkMode = colorMode === 'dark';
  //const [liked, setLiked] = useState([]);
  const [rating, setRating] = useState(0);
  const [favorited, setFavorite] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [overlayMessage, setOverlayMessage] = useState(null);
  const [queues, setQueues] = useState([]);
  const navigate = useNavigate();
  const imageSrc = getImageSrc(activity.ActivityID);
  const backgroundColor = getBackgroundColor(activity.ActivityID);
  const maxLength = 100;
  const truncatedText =
    activity.Description.length > maxLength
      ? activity.Description.slice(0, maxLength) + "..."
      : activity.Description;
  var loggedIn;
  const tokenString = sessionStorage.getItem("token");
  const userToken = JSON.parse(tokenString);
  if (tokenString) {
    loggedIn = true;
  } else {
    loggedIn = false;
  }
  
  useEffect(() => {
    fetch(`http://localhost:8081/ratings/activity/${activity.ActivityID}`)
      .then((res) => res.json())
      .then((data) => setRating(data[0].AverageRating))
      .catch((err) => console.log(err));
    
    fetch(`http://localhost:8081/queues/user/${userToken}`)
      .then((res) => res.json())
      .then((data) => setQueues(data))
      .catch((err) => console.log(err));

    const fetchUserFavorites = async () => {
      try {
        const response = await fetch(`http://localhost:8081/favorites/${userToken}/${activity.ActivityID}`);
        if (response.ok) {
          const userFavorites = await response.json();
          setFavorite(userFavorites[0].ActivityID === (activity.ActivityID));
        } else {
          console.error(`Failed to fetch user favorites for activity ${activity.ActivityID}`);
        }
      } catch (error) {
        
      }
    };
    if (userToken) {
      fetchUserFavorites();
    }
  }, [userToken, activity.ActivityID]);

  const StarRating = ({ rating }) => {
    const stars = Array(5)
      .fill(0)
      .map((_, index) => {
        let fill;
     
        if (index +1 <= rating) {
          fill = 'orange';
        } else if (index + 1 - rating <= 0.5) {
          fill = `url(#half-fill)`;
        } else {
          fill = 'gray';
        }
  
        return (
          <svg key={index} width="24" height="24" viewBox="0 0 24 24" fill={fill}>
            <defs>
              <linearGradient id="half-fill" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="50%" style={{ stopColor: 'orange', stopOpacity: 1 }} />
                <stop offset="50%" style={{ stopColor: 'gray', stopOpacity: 1 }} />
              </linearGradient>
            </defs>
            <path
              d="M12 2l2.4 7.2h7.6l-6 4.8 2.4 7.2-6-4.8-6 4.8 2.4-7.2-6-4.8h7.6z"
              fillRule="evenodd"
            />
          </svg>
        );
      });
  
    return <Flex>{stars}</Flex>;
  };

  // const handleLike = async (e) => {
  //   e.stopPropagation();
  //   setLiked(!liked);
  //   try {
  //     const requestData = {
  //       UserID: userToken,
  //       ActivityID: activity.ActivityID,
  //     };
  //     const response = await fetch(`http://localhost:8081/like`, {
  //       method: !liked ? 'DELETE' : 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(requestData),
  //     });
  //     if (response.ok) {
  //       const responseData = await response.json();
  //       console.log(`Activity ${activity.ActivityID} ${!liked ? 'disliked' : 'liked'}`);
  //       console.log('Response data:', responseData);
  //     } else {
  //       console.error(`Failed to ${!liked ? 'dislike' : 'like'} activity ${activity.ActivityID}`);
  //     }
  //   } catch (error) {
  //     console.error(`Error while ${!liked ? 'disliking' : 'liking'} activity ${activity.ActivityID}:`, error);
  //   } finally {
  //   }
  // };

  const handleFavorite = async (e) => {
    e.stopPropagation();
    if (!loggedIn) {
      navigate('/login');
    } else {
      setFavorite(!favorited);
      try {
        const requestData = {
          UserID: userToken,
          ActivityID: activity.ActivityID,
        };
        const response = await fetch(`http://localhost:8081/favorite`, {
          method: favorited ? 'DELETE' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
        });
        if (response.ok) {
          const responseData = await response.json();
          console.log(`Activity ${activity.ActivityID} ${favorited ? 'unfavorited' : 'favorited'}`);
          console.log('Response data:', responseData);
        } else {
          console.error(`Failed to ${favorited ? 'unfavorite' : 'favorite'} activity ${activity.ActivityID}`);
        }
      } catch (error) {
        console.error(`Error while ${favorited ? 'unfavoriting' : 'favoriting'} activity ${activity.ActivityID}:`, error);
      } finally {
      }
    }
  };

  function handleAddToQueue(queueID) {
    const requestData = {
      QueueID: queueID,
      ActivityID: activity.ActivityID,
    };
    fetch('http://localhost:8081/queues/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log('Activity successfully added to queue:', data);
        if (data.code == 'ER_DUP_ENTRY') {
          setOverlayMessage('Aktivitet allerede i kø');
          setTimeout(() => {
            setOverlayMessage(null);
          }, 2000);
        } else {
          setOverlayMessage('Aktivitet lagt til');
          setTimeout(() => {
            setOverlayMessage(null);
          }, 2000);
        }
      })
      .catch((error) => {
        console.error('Error adding to queue:', error);
      });

    setShowOverlay(false);
  }

  return (
    <Card
      borderRadius="10px"
      bg={backgroundColor}
      style={{ cursor: "pointer" }}
      boxShadow="md"
      transition="box-shadow 0.3s ease"
      _hover={{ boxShadow: "xl" }}
      onClick={() => chooseActivityForDisplay(activity.ActivityID)}
      width="250px"
      spacing="3rem"
    >
      <CardHeader maxH="5rem">
        <Flex h="100%" justifyContent="space-between">
          <Box p="0">
            <Heading size="md" color={"#000000"}>
              {activity.Name}
            </Heading>
          </Box>
          <Box>
            <Image
              src={imageSrc}
              alt={`Lek ${activity.Name}`}
              height="130%"
              width="auto"
            />
          </Box>
        </Flex>
      </CardHeader>

      <CardBody pb="5rem">
        {/* Display the average rating */}
        <Box position="absolute" bottom="0" left="0">
          <StarRating rating={rating} />
        </Box>

        <Box overflowY="auto" maxHeight="200px">
          <Text
            overflow="hidden"
            whiteSpace="nowrap"
            textOverflow="ellipsis"
            display="block"
            color={"#000000"}
          >
            {truncatedText}
          </Text>
        </Box>

        {/* Display the favorite button */}
        <IconButton
          aria-label="Favorite"
          icon={favorited ? <AiFillHeart color="red" /> : <AiOutlineHeart color="black" />}
          onClick={handleFavorite}
          style={{ position: "absolute", bottom: "0", right: "0", backgroundColor: 'rgba(0, 0, 0, 0)' }}
        />
        
        {/* Display the add icon */}
        <IconButton
          aria-label="Add to Queue"
          icon={<FaPlus />}
          onClick={(event) => {
            event.stopPropagation();
            setShowOverlay(true);
            setOverlayMessage(null);
          }}
          style={{ position: "absolute", bottom: "2.5rem", right: "0", backgroundColor: 'rgba(0, 0, 0, 0)' }}
        />

        {/* Display the like button */}
        {/* <IconButton
          aria-label="Like"
          icon={!liked ? <FontAwesomeIcon icon={faThumbsUp} color="blue" /> : <FontAwesomeIcon icon={faThumbsUpOutline} />}
          onClick={handleLike}
          style={{ position: "absolute", bottom: "1", right: "0" }}
        /> */}

        {/* Overlay */}
        {showOverlay && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 5000,
              background: 'rgba(0, 0, 0, 0.5)',
            }}
            onClick={(event) => event.stopPropagation()}
          >

            <div
              style={{
                position: 'absolute',
                top: event.clientY,
                left: event.clientX,
                transform: 'translate(-50%, -50%)',
                background: '#fff',
                padding: '50px',
                borderRadius: '8px',
              }}
            >

              <h2 style={{
                fontWeight: "bold", padding: '5px', borderRadius: '5px', top: "0", marginTop: '-20px'
              }}>Velg kø</h2>
              <div>
                {queues.map((queue, index) => (
                  <div
                    key={index}
                    style={{ fontSize: '18px', margin: '10px', cursor: 'pointer' }}
                    onClick={() => handleAddToQueue(queue.QueueID)}
                  >
                    <HamburgerIcon boxSize={4} marginRight="5px" />{queue.Title}
                  </div>
                ))}
              </div>

              <button style={{
                backgroundColor: '#FFE4C9', padding: '3px', borderRadius: '5px', position: "absolute"
                , bottom: "0"
                , left: "0", margin: '8px'
              }}


                onClick={(event) => {
                  event.stopPropagation();
                  setShowOverlay(false);
                }}
              >
                Avslutt
              </button>
            </div>

          </div>
        )}

        
        {/* Temporary overlay message */}
        {overlayMessage && (
          <div
            style={{
              position: 'fixed',
              top: event.clientY,
              left: event.clientX,
              transform: 'translate(-50%, -50%)',
              background: 'rgba(255, 255, 255, 0.8)',
              padding: '20px',
              borderRadius: '8px',
              zIndex: 10000,
            }}
          >
            {overlayMessage}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

// Function to get the correct image source based on activity
function getImageSrc(activity) {
  switch (activity % 3) {
    case 1:
      return Picture1;
    case 2:
      return Picture2;
    case 0:
      return Picture3;
    default:
      return null;
  }
}

// Function to get the correct background color based on activity
function getBackgroundColor(activity) {
  switch (activity % 3) {
    case 1:
      return "#FFE4C9";
    case 2:
      return "#E78895";
    case 0:
      return "#BED1CF";
    default:
      return null;
  }
}

export default ActivityCard;