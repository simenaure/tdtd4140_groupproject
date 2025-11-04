import React, { useState, useEffect } from "react";
import {
  Box,
  Heading,
  Text,
  useColorMode,
  Image,
  Button,
  Textarea,
  Flex,
  Icon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Input,
  IconButton,
} from "@chakra-ui/react";
import { ArrowBackIcon, StarIcon, BellIcon } from "@chakra-ui/icons";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import Navbar from "../Navbar";
import { Buffer } from 'buffer';
import { useNavigate } from 'react-router-dom';
import Comment from "../Comment";
import { useParams } from 'react-router-dom';
import Stopwatch from "../Stopwatch";

function Activity({adminActivityID=null}) {
  const { colorMode } = useColorMode();
  const bgColor = colorMode === "dark" ? "#1A202C" : "#FFF7F1";
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  let { activityID } = useParams();
  if (!activityID) {
    activityID = adminActivityID
  }

  const tokenString = sessionStorage.getItem("token");
  const userToken = JSON.parse(tokenString);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [averageRating, setAverageRating] = useState(null);
  const [placeholderText, setPlaceholderText] = useState("Skriv din kommentar her...");
  const [ratingAndComments, setRatingAndComments] = useState('');
  const [chosenActivity, setActivity] = useState([]);
  const [rated, setRated] = useState(false);
  const [favorited, setFavorite] = useState(false);
  const [reportTitle, setReportTitle] = useState("");
  const [reportDescription, setReportDescription] = useState("");

  var count = 0;
  useEffect(() => {
    fetch(`http://localhost:8081/activities/exists/${activityID}`)
      .then((res) => res.json())
      .then((data) => setExists(data.exists))
      .catch((err) => console.log(err));

    fetch(`http://localhost:8081/ratings/exists/${userToken}/${activityID}`)
      .then((res) => res.json())
      .then((data) => setRated(data.exists))
      .catch((err) => console.log(err));

    fetch(`http://localhost:8081/activities/id/${activityID}`)
      .then((res) => res.json())
      .then((data) => setActivity(data))
      .catch((err) => console.log(err));

    fetch(`http://localhost:8081/ratings/activity/${activityID}`)
      .then((res) => res.json())
      .then((data) => setAverageRating(data[0].AverageRating))
      .catch((err) => console.log(err));

    fetch(`http://localhost:8081/ratings/activity/comments/${activityID}`)
      .then((res) => res.json())
      .then((data) => setRatingAndComments(data))
      .catch((err) => console.log(err));

    const fetchUserFavorites = async () => {
      try {
        const response = await fetch(`http://localhost:8081/favorites/${userToken}/${activityID}`);
        if (response.ok) {
          const userFavorites = await response.json();
          setFavorite(userFavorites[0].ActivityID == (activityID));
        } else {
          console.error(`Failed to fetch user favorites for activity ${activityID}`);
        }
      } catch (error) {
        
      }
    };
    if (userToken && count === 0) {
      count +=1;
      fetchUserFavorites();
    }
  }, []);

  function setExists(exists) {
    if (!exists) {
      navigate("/")
    }
  }

  const handleFavorite = async (e) => {
    e.stopPropagation();
    if (!userToken) {
      navigate('/login');
    } else {
      setFavorite(!favorited);
      try {
        const requestData = {
          UserID: userToken,
          ActivityID: activityID,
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
          console.log(`Activity ${activityID} ${favorited ? 'unfavorited' : 'favorited'}`);
          console.log('Response data:', responseData);
        } else {
          console.error(`Failed to ${favorited ? 'unfavorite' : 'favorite'} activity ${activityID}`);
        }
      } catch (error) {
        console.error(`Error while ${favorited ? 'unfavoriting' : 'favoriting'} activity ${activityID}:`, error);
      } finally {
      }
    }
  };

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

        setRatingAndComments((prevComments) => {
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

  function handleExitActivityDisplay() {
    const tokenString = sessionStorage.getItem("past");
    const token = JSON.parse(tokenString);
    const queueString = sessionStorage.getItem("queue");
    const queue = JSON.parse(queueString);
    sessionStorage.removeItem('queue');
    sessionStorage.removeItem('activity');
    sessionStorage.removeItem('past');
    if (token === 1) {
      navigate('/mypage');
    } else if (token === 2) {
      navigate(`/queue/${queue}`);
    } else {
      navigate('/');
    }
  }

  function handleRatingClick(value) {
    setRating(value);
  }

  function handleCommentChange(event) {
    setComment(event.target.value);
  }

  function handleCommentSubmission() {
    if (userToken) {
      setComment('');
      setPlaceholderText("Sendt!");

      const requestData = {
        UserID: userToken,
        ActivityID: activityID,
        Rating: rating,
        Comment: comment,
      };

      fetch('http://localhost:8081/rate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      })
        .then((response) => response.json())
        .then((data) => {
          console.log('Successfully rated:', data);
          window.location.reload();
        })
        .catch((error) => {
          console.error('Error creating rating:', error);
        });

      setTimeout(() => {
        setPlaceholderText("Skriv din kommentar her...");
      }, 2000);
    } else {
      sessionStorage.removeItem('activity');
      navigate('/login');
    }
  }

  const handleReportTitleChange = (event) => {
    setReportTitle(event.target.value);
  };

  const handleReportDescriptionChange = (event) => {
    setReportDescription(event.target.value);
  };

  function handleReportSubmission() {
    console.log("in handleReportSubmission");
    if (reportTitle && reportDescription) {
      const requestData = {
        UserID: userToken,
        ActivityID: activityID,
        Title: reportTitle,
        Description: reportDescription,
      };
      fetch('http://localhost:8081/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      })
        .then((response) => response.json())
        .then((data) => {
          console.log('Report created successfully:', data);
          onClose()
        })
        .catch((error) => {
          console.error('Error creating report:', error);
        });
    } else {
      alert("En rapport må inneholde en tittel og en beskrivelse av leken.")
    }
  }

  function checkReporterLoggedIn() {
    if (! userToken) {
      navigate("/login");
    }
  }

  function handleReportActivity() {
    checkReporterLoggedIn();
    onOpen();
  }

  const StarRating = ({ rating }) => {
    const stars = Array(5)
      .fill(0)
      .map((_, index) => {
        let fill;

        if (index + 1 <= rating) {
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

  return (
    <Box bg={bgColor} minH="100vh">
      <Navbar />
  
      {chosenActivity ? (
        chosenActivity.map((act, index) => (
          <Box key={index} ml="2rem" bg={bgColor}>
            <ArrowBackIcon
              boxSize="2rem"
              onClick={handleExitActivityDisplay}
              style={{ cursor: "pointer" }}
              mt="-4rem"
            />
            <Box ml="20%" mr="20%">
              <Heading pb="2rem">{act.Name}</Heading>
  
              <Box
                display="flex"
                flexDirection="row"
                alignItems="center"
                justifyContent="space-between"
              >
                <div id="gameinfo" style={{ fontSize: "18px" }}>
                  <div style={{ marginBottom: "2rem", display: "flex", alignItems: "center" }}>
                    {<StarRating rating={averageRating} />}

                    <IconButton
                      aria-label="Favorite"
                      icon={favorited ? <AiFillHeart color="red" /> : <AiOutlineHeart color="black" />}
                      onClick={handleFavorite}
                      style={{ marginLeft: "1rem", fontSize: "24px" }}
                    />
                  </div>
                    <div style={{ marginBottom: "1rem" }}>
                    <span style={{ fontWeight: "bold", fontSize: "20px" }}>
                      Antall spillere:{" "}
                    </span>
                    {act.Players}
                  </div>
                  <div style={{ marginBottom: "1rem" }}>
                    <span style={{ fontWeight: "bold", fontSize: "20px" }}>
                      Utstyr:{" "}
                    </span>
                    {act.Equipment}
                  </div>
                  <div style={{ marginBottom: "1rem" }}>
                    <span style={{ fontWeight: "bold", fontSize: "20px" }}>
                      Tidsbruk:{" "}
                    </span>
                    {act.TimeUse}
                  </div>
                </div>
  
                {act.Image && (
                  <Image
                    src={`data:image;base64,${Buffer.from(act.Image).toString(
                      "base64"
                    )}`}
                    alt="Activity Image"
                    style={{ maxWidth: "60%", justifyContent: "flex-end" }}
                  />
                )}
              </Box>
  
              <h2
                style={{
                  fontWeight: "bold",
                  fontSize: "20px",
                  marginBottom: "20px",
                }}
              >
                Spillets gang:
              </h2>
              <Text style={{ fontSize: "18px" }}>{act.Description}</Text>

              <Flex mt="2rem" cursor="pointer" onClick={handleReportActivity}>
                <BellIcon mr="1rem" />
                <Text mt="-3px">Rapporter lek</Text>
              </Flex>
                
              <Stopwatch />

              {!rated && (
                <>
                  <h2
                    style={{
                      fontSize: "20px",
                      marginBottom: "20px",
                      fontWeight: "bold",
                      marginTop: "40px",
                    }}
                  >
                    Legg til kommentar:
                  </h2>
  
                  <Box>
                    <Flex>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Icon
                          as={StarIcon}
                          key={value}
                          boxSize={4}
                          color={
                            value <= rating ? "yellow.500" : "gray.200"
                          }
                          cursor="pointer"
                          onClick={() => handleRatingClick(value)}
                        />
                      ))}
                    </Flex>
                    <Textarea
                      placeholder={placeholderText}
                      value={comment}
                      onChange={handleCommentChange}
                      mt={2}
                      marginBottom={"1rem"}
                    />
                  </Box>
  
                  <Button
                    bg="#FFE4C9"
                    variant="solid"
                    width={{ base: "100%", sm: "50%", md: "20%" }}
                    fontSize={{ base: "16px", sm: "18px", md: "20px" }}
                    color={"black"}
                    onClick={handleCommentSubmission}
                  >
                    Publiser
                  </Button>
                </>
              )}
              <Box
                style={{
                  marginTop: "2rem",
                }}
              >
                {Array.isArray(ratingAndComments) ? (
                  ratingAndComments.map((comment, index) => (
                    <Comment
                      key={index}
                      userid={comment.UserID}
                      activityid={comment.ActivityID}
                      username={comment.UserName}
                      date={comment.Timestamp}
                      comment={comment.Comment}
                      rating={comment.Rating}
                      userToken={userToken}
                      onEdit={onEdit}
                      handleCommentTitle={handleExitActivityDisplay}
                    />
                  ))
                ) : (
                  <div>Ingen kommentarer finnes for denne leken</div>
                )}
              </Box>
  
              <div style={{ padding: "100px" }}>
                
              </div>
            </Box>
          </Box>
        ))
      ) : (
        <div>Test</div>
      )}

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Rapporter innhold</ModalHeader>
          <ModalCloseButton />
          <ModalBody>

            <Input mb="1rem" placeholder="Tittel" value={reportTitle} onChange={(event) => setReportTitle(event.target.value)}/>
            <Textarea placeholder="Beskrivelse" height="10rem" value={reportDescription} onChange={(event) => setReportDescription(event.target.value)}></Textarea>
          </ModalBody>

          <ModalFooter>
            <Button colorScheme='blue' mr={3} onClick={handleReportSubmission}>
              Rapporter
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default Activity;
