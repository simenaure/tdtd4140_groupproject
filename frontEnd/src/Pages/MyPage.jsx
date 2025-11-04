import React, { useState, useEffect } from "react";
import {
  Box,
  CloseButton,
  SimpleGrid,
  useColorMode,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import Navbar from "../Navbar";
import ActivityCard from "../ActivityCard";
import { useNavigate } from 'react-router-dom';
import Comment from "../Comment";
import RouletteWheel from "./RouletteWheel";
import { HamburgerIcon } from '@chakra-ui/icons';

function MyPage() {
  const { colorMode } = useColorMode();
  const bgColor = colorMode === "dark" ? "#1A202C" : "#FFF7F1";
  const textColor = colorMode === "dark" ? "black" : "black";
  const [myActivities, setMyActivities] = useState([]);
  const [likedActivities, setLikedActivities] = useState([]);
  const [comments, setComments] = useState([]);
  const [queues, setQueues] = useState([]);
  const [showOverlay, setShowOverlay] = useState(false);
  const [newQueueTitle, setNewQueueTitle] = useState('');
  const navigate = useNavigate();

  const tokenString = sessionStorage.getItem("token");
  const userToken = JSON.parse(tokenString);

  useEffect(() => {
    if (!userToken) {
      navigate('/');
    }
    fetch(`http://localhost:8081/activities/user/${userToken}`)
      .then((res) => res.json())
      .then((data) => setMyActivities(data))
      .catch((err) => console.log(err));

    fetch(`http://localhost:8081/favorites/user/${userToken}`)
      .then((res) => res.json())
      .then((data) => setLikedActivities(data))
      .catch((err) => console.log(err));

    fetch(`http://localhost:8081/ratings/user/${userToken}`)
      .then((res) => res.json())
      .then((data) => setComments(data))
      .catch((err) => console.log(err));

    fetch(`http://localhost:8081/queues/user/${userToken}`)
      .then((res) => res.json())
      .then((data) => setQueues(data))
      .catch((err) => console.log(err));
  }, [userToken]);

  function chooseActivityForDisplay(activityID) {
    sessionStorage.setItem("past", JSON.stringify(1));
    navigate(`/activity/${activityID}`);
  }

  function handleQueueClick(queueID) {
    navigate(`/queue/${queueID}`);
  }

  function handleFavoriteClick(queueID) {
    navigate(`/favorites/${userToken}`);
  }

  function onEdit(userid, activityid, editedComment, newRating) {
    const requestData = {
      Comment: editedComment,
      Rating: newRating,
    };

    fetch(`http://localhost:8081/ratings/both/${activityid}/${userid}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log('Successfully changed rating:', data);

        setComments((prevComments) => {
          const updatedComments = prevComments.map((comment) =>
            comment.ActivityID === activityid && comment.UserID === userid
              ? { ...comment, Comment: editedComment, Rating: newRating }
              : comment
          );
          return updatedComments;
        });
      })
      .catch((error) => {
        console.error('Error changing rating:', error);
      });
  }

  function handleCreateQueue() {
    console.log('Creating a new queue with title:', newQueueTitle);

    const requestData = {
      Title: newQueueTitle,
      UserID: userToken,
    };
    fetch('http://localhost:8081/queues', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log('Queue created successfully:', data);
        setQueues((prevQueues) => [...prevQueues, data.data]);
      })
      .catch((error) => {
        console.error('Error creating queue:', error);
      });

    setNewQueueTitle('');
    setShowOverlay(false);
  }

  return (
    <Box bg={bgColor} height="100vh" >
      <Navbar />
      <Link to="/">
        <CloseButton size="lg" ml="4" mt="-8" mb="2" />
      </Link>

      <Tabs>
        <TabList>
          <Tab>Mine leker</Tab>
          <Tab>Favoritter</Tab>
          <Tab>Mine kommentarer</Tab>
          <Tab>Mine køer</Tab>
          <Tab>Spin the wheel</Tab>
        </TabList>

        <TabPanels bg={bgColor}>
          <TabPanel>
            {/* Mine leker - komponent */}
            <Box>
              <SimpleGrid
                columns={{ base: 1, md: 2, lg: 3 }}
                spacing={4}
                maxWidth="800px"
                marginX="auto"
              >
                {myActivities.map((activity, index) => (
                  <ActivityCard
                    key={index}
                    activity={activity}
                    chooseActivityForDisplay={chooseActivityForDisplay}
                  />
                ))}
              </SimpleGrid>
            </Box>
          </TabPanel>

          <TabPanel>
            {/* Favoriserte leker - komponent */}
            <Box>
              <SimpleGrid
                columns={{ base: 1, md: 2, lg: 3 }}
                spacing={4}
                maxWidth="800px"
                marginX="auto"
              >
                {likedActivities.map((activity, index) => (
                  <ActivityCard
                    key={index}
                    activity={activity}
                    chooseActivityForDisplay={chooseActivityForDisplay}
                  />
                ))}
              </SimpleGrid>
            </Box>
          </TabPanel>

          <TabPanel>
            {/* Mine kommentarer */}
            <Box style={{ paddingLeft: "10%", paddingRight: "10%" }}>
              <Box style={{ paddingLeft: "10%", paddingRight: "10%" }}>
                {comments.map((comment, index) => (
                  <Comment
                    key={index}
                    userid={comment.UserID}
                    activityid={comment.ActivityID}
                    username={comment.ActivityName}
                    date={comment.Timestamp}
                    comment={comment.Comment}
                    rating={comment.Rating}
                    fromMyPage={true}
                    userToken={userToken}
                    onEdit={onEdit}
                    handleCommentTitle={chooseActivityForDisplay}
                  />
                ))}
              </Box>
            </Box>
          </TabPanel>

          <TabPanel>
            {/* Mine køer */}
            <div style={{ display: 'flex', justifyContent: 'center'}}>
              <Box p="6" bg={bgColor}  textAlign="center" padding="2rem 20rem"
                borderRadius="6px" ml="8"  border= '2px solid #BED1CF' backgroundColor='#BED1CF'
              >
              
                <div
                  style={{
                    fontSize: '18px',
                    margin: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    fontStyle: 'bold', 
                    backgroundColor: '#FFE4C9',
                    padding: '1rem',
                    borderRadius: "6px",
                  }}
                  onClick={() => setShowOverlay(true)}
                >
                  <span style={{ marginRight: '5px'}}>+</span> Legg til kø
                </div>
                <div
                    style={{ fontSize: '18px', margin: '10px', cursor: 'pointer' }}
                    onClick={() => handleFavoriteClick()}
                  >
                    <span style={{ marginRight: '5px', color: 'red'}}>&hearts;</span>{"Favoritter"}
                </div>
                {queues.map((queue, index) => (
                  <div
                    key={index}
                    style={{ 
                      fontSize: '18px', 
                      margin: '10px', 
                      cursor: 'pointer', 
                      padding: '0.5rem',
                     }}
                    onClick={() => handleQueueClick(queue.QueueID)}
                  >
                    <HamburgerIcon boxSize={4} marginRight="5px" /> {queue.Title}
                  </div>
                ))}
              
              </Box>
            </div>

            {/* Overlay */}
            {showOverlay && (
              <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0, 0, 0, 0.5)' }}>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: '#fff', padding: '60px', borderRadius: '8px' }}>
                  <h2 style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translate(-50%, -50%)' }}>Lag en ny kø!</h2>

                  <label htmlFor="newQueueTitle">Tittel på kø:</label>
                  <input
                    type="text"
                    id="newQueueTitle"
                    value={newQueueTitle}
                    onChange={(e) => setNewQueueTitle(e.target.value)}
                    placeholder="Navn på ny kø"
                    style={{
                      width: '100%', padding: '8px', boxSizing: 'border-box', border: '2px solid #cccccc',

                    }}
                  />
                  <Box p="6" bg={bgColor} backgroundColor="#FFE4C9" textAlign="center" padding="0.2rem 0.2rem"
                    borderRadius="6px" ml="8"
                    position="absolute"
                    bottom="0"
                    right="0"
                    margin='8px'
                  >
                    <button onClick={handleCreateQueue}>Lag kø</button>
                  </Box>
                  <Box p="6" bg={bgColor} backgroundColor="#FFE4C9"
                    textAlign="center"
                    padding="0.2rem 0.2rem"
                    borderRadius="6px" ml="8"
                    position="absolute"
                    bottom="0"
                    left="0"
                    margin='8px'

                  >

                    <button onClick={() => setShowOverlay(false)}>Avslutt</button>
                  </Box>
                </div>

              </div>

            )}
          </TabPanel>

          <TabPanel>
            <RouletteWheel />
          </TabPanel>

        </TabPanels>
      </Tabs>
    </Box >
  );
}

export default MyPage