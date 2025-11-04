import { Box, Input, Stack, Button, Textarea, CloseButton, useColorMode } from "@chakra-ui/react";
import Navbar from "../Navbar";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

function NewActivity() {
  const navigate = useNavigate();
  const [gamename, setGamename] = useState("");
  const [players, setPlayers] = useState("");
  const [gear, setGear] = useState("");
  const [timeuse, setTimeuse] = useState("");
  const [description, setDescription] = useState("");
  const [pic, setPic] = useState("");
  const { colorMode } = useColorMode();
  const [selectedCategoryId, setCategoryIDs] = useState([]);
  const [categories, setCategories] = useState([]);
  const bgColor = colorMode === "dark" ? "#1A202C" : "#FFF7F1";

  const handleGamenameChange = (e) => {
    setGamename(e.target.value);
  };

  const handlePlayersChange = (e) => {
    const inputValue = e.target.value;
    const regex = /^[0-9+]*$/;
    if (regex.test(inputValue)) {
      setPlayers(inputValue);
    }
  };

  const handleGearChange = (e) => {
    setGear(e.target.value);
  };

  const handleTimeuseChange = (e) => {
    setTimeuse(e.target.value);
  };

  const handleDescriptionChange = (e) => {
    setDescription(e.target.value);
  };

  const handlePicChange = (e) => {
    const file = e.target.files[0];
    setPic(file);
  };

  const tokenString = sessionStorage.getItem("token");
  const userToken = JSON.parse(tokenString);

  useEffect(() => {
    if (!userToken) {
      navigate('/');
    }

    fetch('http://localhost:8081/categories')
    .then((res) => res.json())
    .then((data) => setCategories(data))
    .catch((err) => console.log(err));
  }, []);

  function handleShare() {
    const tokenString = sessionStorage.getItem("token");
    const userToken = JSON.parse(tokenString);
  
    const formData = new FormData();
    formData.append("Name", gamename);
    formData.append("Description", description);
    formData.append("User", JSON.stringify(userToken));
    formData.append("Players", players);
    formData.append("Equipment", gear);
    formData.append("TimeUse", timeuse);
    formData.append("Image", pic);
    formData.append("Categories", JSON.stringify(selectedCategoryId));
  
    const headers = {
      
    };

    fetch("http://localhost:8081/activities", {
      method: "POST",
      headers: headers,
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Activity created successfully:", data);
        navigate("/");
      })
      .catch((error) => {
        console.error("Error creating activity:", error);
      });
  }

  const handleCategoryToggle = (categoryId) => {
    if (selectedCategoryId.includes(categoryId)) {
      setCategoryIDs(selectedCategoryId.filter((id) => id !== categoryId));
    } else {
      setCategoryIDs([...selectedCategoryId, categoryId]);
    }
  };

  return (
      <Box bg={bgColor}>
        <Navbar />
        <Link to="/">
          <CloseButton size="lg" ml="4" mt="-8" mb="2" />
        </Link>

        <Box p="4" minH="100vh">
          <h2 style={{ fontSize: "30px", marginLeft: "3%" }}>
            {" "}
            Legg ut din egen lek!
          </h2>
          <p style={{ marginLeft: "3%", marginTop: "20px" }}>
            {" "}
            Her kan du legge ut dine beste leker og dele med andre!
          </p>

          <Stack
            spacing={3}
            width="50%"
            style={{ padding: "30px", fontSize: "20px" }}
          >
            <div>navn på lek</div>
            <Input
              placeholder="f.eks navneleken"
              size="lg"
              value={gamename}
              onChange={handleGamenameChange}
            />
            <div>antall spillere</div>
            <Input
              placeholder="f.eks 4+"
              size="lg"
              value={players}
              onChange={handlePlayersChange}
            />
            <div>utstyr</div>
            <Input
              placeholder="f.eks kortstokk, stort område"
              size="lg"
              value={gear}
              onChange={handleGearChange}
            />
            <div>tidsbruk</div>
            <Input
              placeholder="f.eks 30min"
              size="lg"
              value={timeuse}
              onChange={handleTimeuseChange}
            />
            <div>beskrivelse</div>
            <Textarea
              placeholder="forklar leken"
              size="lg"
              value={description}
              onChange={handleDescriptionChange}
            />
            <div>bilde</div>
            <Input
              type="file"
              accept="image/*"
              placeholder="legg inn url"
              onChange={handlePicChange}
            />
            <div >
              <h2>Velg kategorier:</h2>
              {categories.map((category) => (
                <label key={category.CategoryID} style={{ paddingRight: "2%" }}>
                  <input
                    type="checkbox"
                    checked={selectedCategoryId.includes(category.CategoryID)}
                    onChange={() => handleCategoryToggle(category.CategoryID)}
                  />
                  {category.CategoryName}
                </label>
              ))}
          </div>

          <Button
            bg="#FFE4C9"
            variant="solid"
            width="25%"
            style={{ color: "black", fontSize: "20px", marginTop: "20px" }}
            onClick={handleShare}
            >
              Del
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

export default NewActivity;