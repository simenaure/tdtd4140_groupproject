import React, { useState, useEffect } from "react";
import {
  Box,
  SimpleGrid,
  Input,
  InputGroup,
  InputRightElement,
  IconButton,
  Center,
  useColorMode,
  flexbox,
} from "@chakra-ui/react";

import { SearchIcon } from "@chakra-ui/icons";
import Navbar from "../Navbar";
import ActivityCard from "../ActivityCard";
import {Buffer} from 'buffer';
import { useNavigate } from 'react-router-dom';
Buffer.from('anything','base64');

function HomePage() {
  const { colorMode } = useColorMode();
  const bgColor = colorMode === "dark" ? "#1A202C" : "#FFF7F1";
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategoryId, setCategoryIDs] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch('http://localhost:8081/categories')
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.log(err));
  
      let url = `http://localhost:8081/activities/categories`;
      const queryParams = [];
      if (searchTerm !== "") {
          queryParams.push(`searchTerm=${searchTerm}`);
      }
      if (selectedCategoryId.length > 0) {
          queryParams.push(`categoryIds=${selectedCategoryId.join(',')}`);
      }
      if (queryParams.length > 0) {
          url += `?${queryParams.join('&')}`;
      }

      fetch(url)
          .then((res) => res.json())
          .then((data) => setActivities(data))
          .catch((err) => console.log(err));
  }, [searchTerm, selectedCategoryId]);

  function searchHandler(e) {
    setSearchTerm(e.target.value);
  }

  function chooseActivityForDisplay(activityID) {
    navigate(`/activity/${activityID}`);
  }

  const handleCategoryToggle = (categoryId) => {
    if (selectedCategoryId.includes(categoryId)) {
      setCategoryIDs(selectedCategoryId.filter((id) => id !== categoryId));
    } else {
      setCategoryIDs([...selectedCategoryId, categoryId]);
    }
  };

  
  return (
    <Box bg={bgColor} minH="100vh">
      <Navbar />
      <Box p="4" bg={bgColor} >
        
        <InputGroup width="500px" display="block" mx="auto" mb="4rem">
          <Input
            width="500px"
            placeholder="Søk"
            paddingRight="3rem"
            onChange={searchHandler}
            value={searchTerm}
          />
          <InputRightElement>
            <IconButton
              aria-label="Search"
              icon={<SearchIcon />}
              variant="ghost"
              colorScheme="gray"
            />
          </InputRightElement>
        </InputGroup>
        <div 
          style={{ 
            width: "1000px",
            margin: "0 auto",
            marginBottom: "4rem",
            display: "flex",
            justifyContent: "center",
            fontSize: "20px"
            }}
          >
          {/* <h2>Velg kategorier:</h2> */}
          {categories.map((category) => (
            <label key={category.CategoryID} style={{ paddingRight: "2%" }}>
              <input
                type="checkbox"
                checked={selectedCategoryId.includes(category.CategoryID)}
                onChange={() => handleCategoryToggle(category.CategoryID)}
              />
              {" "}{category.CategoryName}
            </label>
          ))}
        </div>
       
        
        {/* box med reklame og leker */}
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" >

          <a href="https://www.freia.no/produkter/kvikk-lunsj-4pk-188g-1884/" target="_blank">
            <img 
              src="../src/assets/kvikklunsj4.png"
              alt="Bilde 1" 
              style={{ width: "200px", height: "150vh", objectFit: "cover" }}  
            />
          </a>

          <SimpleGrid
            columns={{ base: 1, md: 2, lg: 3 }}
            spacing={4}
            maxWidth="800px"
            marginX="auto"
            marginLeft="95px"
          >
            {activities.map((activity, index) => (
              <ActivityCard
                key={index}
                activity={activity}
                chooseActivityForDisplay={chooseActivityForDisplay}
              />
            ))}
            <Box display="flex" marginLeft="0px" marginTop="20px" alignItems="flex-start" >
              {activities.length === 0 && <Center>Ingen resultater</Center>}
            </Box>
          </SimpleGrid>
          
          <a href="https://solo.no/om-solo" target="_blank">
            <img 
              src="../src/assets/solo2.jpg"
              alt="Bilde 1" 
              style={{ width: "200px", height: "150vh", objectFit: "cover" }}  
            />
          </a>
          
        </Box>
        
      </Box>
    </Box>
  );
}

export default HomePage;