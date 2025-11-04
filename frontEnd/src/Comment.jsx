import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box,
  Avatar,
  Text,
  VStack,
  Flex,
  Button,
  Input,
  Icon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Textarea,
} from '@chakra-ui/react';
import { BellIcon, StarIcon } from "@chakra-ui/icons";

const Comment = ({ userid, activityid, username, date, comment, rating, onEdit, handleCommentTitle, userToken, fromMyPage }) => {
  const [isEditing, setEditing] = useState(false);
  const [editedComment, setEditedComment] = useState(comment);
  const [newRating, setRating] = useState(rating);
  const { isOpen, onOpen, onClose } = useDisclosure()
  const navigate = useNavigate();
  const [reportTitle, setReportTitle] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const owner = userToken == userid ? true : false;

  const handleEdit = () => {
    setEditing(true);
  };

  const handleSave = () => {
    onEdit(userid, activityid, editedComment, newRating);
    setEditing(false);
  };

  function timestampToReadableFormat(timestamp) {
    const date = new Date(timestamp);
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    const formattedDay = day < 10 ? `0${day}` : day;
    const formattedMonth = month < 10 ? `0${month}` : month;

    return `${formattedDay}.${formattedMonth}.${year}`;
  }

  const StarRating2 = ({ rating }) => {
    const stars = Array(5)
      .fill(0)
      .map((_, index) => {
        const color = index < rating ? 'yellow.500' : 'gray.200';

        return (
          <Icon
            key={index}
            as={StarIcon}
            color={color}
            boxSize={4}
            mr={1}
          />
        );
      });
    return (
      <Flex>
        {stars}
      </Flex>
    );
  };

  function checkReporterLoggedIn() {
    if (! userToken) {
      navigate("/login");
    }
  }

  function handleReportButtonClick() {
    checkReporterLoggedIn();
    onOpen();
  }

  function handleRatingReportSubmission() {
    if (reportTitle && reportDescription) {
      const requestData = {
        UserID_Owner: userid,
        UserID_Reporter: userToken,
        ActivityID: activityid,
        Title: reportTitle,
        Description: reportDescription,
      };
      fetch('http://localhost:8081/ratingsreports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      })
        .then((response) => response.json())
        .then((data) => {
          console.log('Rating report created successfully:', data);
          onClose()
        })
        .catch((error) => {
          console.error('Error creating rating report:', error);
        });
    } else {
      alert("En rapport må inneholde en tittel og en beskrivelse av leken.");
    }
  }

  return (
    <Box borderWidth="1px" borderRadius="lg" p="4" mb="4">
      <BellIcon onClick={handleReportButtonClick} float="right" />

      <Flex align="center">
        <Avatar name={username} size="md" mr="2" />
        <VStack align="start" spacing="1">
          {fromMyPage ? (
            <Text fontWeight="bold" onClick={() => handleCommentTitle(activityid)} style={{ fontWeight: "bold", cursor: "pointer" }}>{username}</Text>
          ) : (
            <Text fontWeight="bold" >{username}</Text>
          )}
          <StarRating2 rating={rating} />
          <Text fontSize="sm" color="gray.500">{timestampToReadableFormat(date)}</Text>
        </VStack>

        
      </Flex>
      {isEditing ? (
        <VStack align="start" spacing="2">
            <Flex>
                {[1, 2, 3, 4, 5].map((value) => (
                <Icon
                    as={StarIcon}
                    key={value}
                    boxSize={4}
                    color={
                    value <= newRating ? "yellow.500" : "gray.200"
                    }
                    cursor="pointer"
                    onClick={() => setRating(value)}
                />
                ))}
            </Flex>
          <Input
            value={editedComment}
            onChange={(e) => setEditedComment(e.target.value)}
            placeholder="Edit your comment..."
          />
          <Button colorScheme="teal" onClick={handleSave}>Save</Button>
        </VStack>
      ) : (
        <>
          <Text mt="2">{comment}</Text>
          {owner && (
            <Button colorScheme="teal" size="sm" mt="2" onClick={handleEdit}>Edit</Button>
          )}
        </>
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
            <Button colorScheme='blue' mr={3} onClick={handleRatingReportSubmission}>
              Rapporter
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default Comment;