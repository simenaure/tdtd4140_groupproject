import React, { useState, useEffect } from "react";
import { Box, useColorMode, Flex } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import WheelComponent from "react-wheel-of-prizes";

function RouletteWheel() {
    const { colorMode } = useColorMode();
    const bgColor = colorMode === "dark" ? "#1A202C" : "#FFF7F1";
    const [likedActivities, setLikedActivities] = useState([]);
    const [segments, setSegments] = useState([]);
    const [activityName, setActivityName] = useState(null);
    const [activityID, setActivityID] = useState(null);

    const tokenString = sessionStorage.getItem("token");
    const userToken = JSON.parse(tokenString);

    useEffect(() => {
        fetch(`http://localhost:8081/favorites/user/${userToken}`)
            .then((res) => res.json())
            .then((data) => setLikedActivities(data))
            .catch((err) => console.log(err));

        fetch(`http://localhost:8081/favorites/user/${userToken}`)
            .then((res) => res.json())
            .then((data) => setSegments(data.map((data) => data.Name)))
            .catch((err) => console.log(err));

    }, [userToken]);

    const segColors = ["#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9",
        "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF"
        , "#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF", "#E78895", "#FFE4C9", "#BED1CF"]

    const onFinished = (winner) => {
        const foundActivity = likedActivities.find(activity => activity.Name === winner);
        if (foundActivity) {
            console.log("Found Activity:", foundActivity);
            setActivityName(foundActivity.Name)
        } else {
            console.log("Activity not found");
        }
        setActivityID(foundActivity.ActivityID);
        sessionStorage.setItem("past", JSON.stringify(1));
    };

    function spin() {
        setActivityName(null);
    }

    return (
        <Box bg={bgColor}>
            <Flex alignItems="center">
                <Flex alignItems="center ">
                    {/* Button rendered conditionally based on activityName */}
                    {activityName && (
                        <Flex justifyContent="space-between">
                            <h2 style={{ fontSize: "25px" }}>
                                {activityName}
                            </h2>
                            <Box p="8" bg={bgColor} backgroundColor="#FFE4C9" textAlign="center" padding="0.5rem 1rem"
                                borderRadius="8px" ml="10"
                            >
                                <Link to={`/activity/${activityID}`}
                                >
                                    Gå til lek
                                </Link>
                            </Box>
                        </Flex>
                    )}
                </Flex>
            </Flex>
            <Box textAlign="center" marginTop="1%" marginLeft="27%" onClick={() => spin()}>
                {segments.map((segment, index) => (
                    <WheelComponent
                        key={index}
                        // style={{ marginRight: "50%", marginTop: "10%"}}
                        segments={segments}
                        segColors={segColors}
                        onFinished={(winner) => onFinished(winner)}
                        primaryColor="#FFF7F1"
                        contrastColor="black"
                        buttonText="Spin"
                        isOnlyOnce={false}
                        size={190}
                        upDuration={500}
                        downDuration={600}
                        fontFamily="Arial"
                    />
                ))}
            </Box>
        </Box >
    );
}

export default RouletteWheel