import { useState, useEffect } from "react";
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Box,
  Text,
  Button,
  Center,
} from '@chakra-ui/react';
import { ArrowBackIcon } from "@chakra-ui/icons";
import Activity from './Activity';
import { useNavigate } from "react-router-dom";
import Comment from "../Comment";

function Admin() {
    const [reports, setReports] = useState([]);
    const [reportForDisplay, setReportForDisplay] = useState(null);
    const navigate = useNavigate();
    const tokenString = sessionStorage.getItem("token");
    const userToken = JSON.parse(tokenString);

    const handleBack = () => {
      setReportForDisplay(null);
    };
  
    useEffect(() => {
      if (!userToken) {
        navigate("/");
        return
      }
      fetch(`http://localhost:8081/users/id/${userToken}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => {
        if (data[0].Admin != 1) {
          navigate("/");
        }
      })
      .catch(error => {
        console.error('Error fetching user data:', error);
        // Handle errors here
      });
    }, []);

    async function fetchReports() {
      fetch(`http://localhost:8081/allreports`)
        .then((res) => res.json())
        .then((data) => {
          let combinedArray;
          // Must handle case where one or both report types have no existing entities
          if (Array.isArray(data.reports) && Array.isArray(data.ratingsReports)) {
            combinedArray = [...data.reports, ...data.ratingsReports];
          } else if (Array.isArray(data.reports) && !Array.isArray(data.ratingsReports)) {
            combinedArray = data.reports;
          } else if ( !Array.isArray(data.reports) && Array.isArray(data.ratingsReports)) {
            combinedArray = data.ratingsReports;
          } else {
            combinedArray = [];
          }
          console.log("Sett rapporter: ", combinedArray)
          setReports(combinedArray);
        })
        .catch((err) => console.log(err));
    }
  
    useEffect(() => {
      fetchReports();
    }, []);

    async function deleteActivity(id) {
      try {
        const response = await fetch(`http://localhost:8081/deleteactivity/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          console.log('Activity successfully deleted');
        } else {
          throw new Error('Failed to delete activity');
        }
        const data = await response.json();
      } catch (error) {
        console.error(error);
      }
    };

    async function deleteActivityReport(reportId) {
      try {
        const response = await fetch(`http://localhost:8081/deletereport/${reportId}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          console.log('Activity report successfully deleted');
        } else {
          console.error('Failed to delete report:', response.statusText);
        }
      } catch (error) {
        console.error('Error deleting report:', error);
      }
    };

    async function deleteComment(userID_owner, activityID) {
      const requestData = {
        UserID: userID_owner,
        ActivityID: activityID,
      };
      fetch(`http://localhost:8081/unrate`, {
          method: 'DELETE',
          headers: {
              'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestData)
      })
      .then(response => response.json())
      .then(data => console.log("result: ", data))
      .catch(error => console.error('Error:', error));
    };

    async function deleteRatingsReport(reportId) {
      try {
        const response = await fetch(`http://localhost:8081/deleteratingsreport/${reportId}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          console.log('Rating report successfully deleted', response.statusText);
        } else {
          console.error('Failed to delete report:', response.statusText);
        }
      } catch (error) {
        console.error('Error deleting report:', error);
      }
    };
  
    // Deletes activity or comment
    async function handleDelete() {
      if (reportForDisplay.hasOwnProperty('UserID_Owner')) {
        await deleteComment(reportForDisplay.UserID_Owner, reportForDisplay.ActivityID);
        await deleteRatingsReport(reportForDisplay.ReportID);
      } else {
        await deleteActivity(reportForDisplay.ActivityID);
      }
      fetchReports();
      setReportForDisplay(null);
    };

    async function handleDeleteReport() {
      if (reportForDisplay.hasOwnProperty('UserID_Owner')) {
        await deleteRatingsReport(reportForDisplay.ReportID);
      } else {
        await deleteActivityReport(reportForDisplay.ReportID)
      }
      fetchReports();
      setReportForDisplay(null);
    };

    function timestampToReadableFormat(timestamp) {
      const date = new Date(timestamp);
      const day = date.getDate();
      const month = date.getMonth() + 1; // January is 0
      const year = date.getFullYear();
  
      const formattedDay = day < 10 ? `0${day}` : day;
      const formattedMonth = month < 10 ? `0${month}` : month;
  
      return `${formattedDay}.${formattedMonth}.${year}`;
    };
  
    if (reportForDisplay) {
      return (
        <Box ml="2rem" mr="2rem">
          <Button leftIcon={<ArrowBackIcon />} onClick={handleBack}></Button>
  
          <Box>
            <Box mt="1rem">
              <Text fontWeight="bold">Rapport:</Text>
              <Text>ID: {reportForDisplay.ReportID}</Text>
              <Text>Tittel: {reportForDisplay.Title}</Text>
              <Text>Beskrivelse: {reportForDisplay.Description}</Text>
            </Box>

            <Box mt="2rem">
              <Text fontWeight="bold">Velg respons:</Text>
              <Button m="1rem" onClick={handleDelete}>Slett {reportForDisplay.hasOwnProperty('UserID_Owner') ? "kommentar" : "lek"}</Button>
              <Button m="1rem" onClick={handleDeleteReport}>Ignorer rapport</Button>
            </Box>

            {reportForDisplay.hasOwnProperty('UserID_Owner') ?
              <Comment
                userid={reportForDisplay.UserID_Owner}
                activityid={reportForDisplay.ActivityID}
                username={reportForDisplay.UserName}
                date={reportForDisplay.Rating_Timestamp}
                comment={reportForDisplay.Comment}
                rating={reportForDisplay.Rating}
                userToken={userToken}
                onEdit={() => {}}
                handleCommentTitle={() => {}}
            /> :
              <Activity adminActivityID={""+reportForDisplay.ActivityID} />
            }
            
          </Box>
        </Box>
      );
    };
    return (
      <Box>
        <TableContainer>
          <Table variant='striped'>
            <Thead>
              <Tr>
                <Th>ID</Th>
                <Th>Date</Th>
                <Th>Title</Th>
                <Th>Description</Th>
              </Tr>
            </Thead>
            <Tbody>
              {reports.map((report, index) => (
                <Tr key={index} cursor="pointer" onClick={() => setReportForDisplay(report)}>
                  <Td>{report.ReportID}</Td>
                  <Td>{timestampToReadableFormat(report.Timestamp)}</Td>
                  <Td>{report.Title}</Td>
                  <Td>{report.Description}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </TableContainer>

        <br/>

        {reports.length == 0 &&
            <Center>Ingen rapporter eksisterer.</Center>}
      </Box>
    );
  };
  
  export default Admin;  