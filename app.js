
import express from "express";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const port = 8080;

// Resolve __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set EJS as the view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// TMDb API details
const API_KEY = "0009fd35d55e87b598ead5b5d6d57563";
const BASE_URL = "https://api.themoviedb.org/3";

// Middleware for serving static files
app.use(express.static(path.join(__dirname, "public")));

// Route: Home Page (All Movies)
app.get("/", async (req, res) => {
  const page = req.query.page || 1;

  try {
    const url = `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`;
    const response = await fetch(url);
    const data = await response.json();

    res.render("index", {
      movies: data.results,
      category: "All Movies",
      currentPage: parseInt(page, 10),
    });
  } catch (error) {
    console.error("Error fetching movies:", error);
    res.status(500).send("Failed to load movies.");
  }
});

// Route: Filtered Movies by Category
app.get("/category/:type", async (req, res) => {
  const category = req.params.type;
  const page = req.query.page || 1;

  try {
    let url;

    if (category === "bollywood") {
      url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&region=IN&with_original_language=hi&page=${page}`;
    } else if (category === "hollywood") {
      url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&region=US&with_original_language=en&page=${page}`;
    } else if (category === "english") {
      url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_original_language=en&page=${page}`;
    } else if (category === "south-india") {
      url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&region=IN&with_original_language=ta,te,ml,kn&page=${page}`;
    } else {
      url = `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    res.render("index", {
      movies: data.results,
      category: category
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" "),
      currentPage: parseInt(page, 10),
    });
  } catch (error) {
    console.error("Error fetching category movies:", error);
    res.status(500).send("Failed to load category movies.");
  }
});

// Route: Search Movies
app.get("/search", async (req, res) => {
  const query = req.query.q;
  const page = req.query.page || 1;

  try {
    if (!query) {
      return res.redirect("/");
    }

    const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(
      query
    )}&page=${page}`;
    const response = await fetch(url);
    const data = await response.json();

    res.render("index", {
      movies: data.results,
      category: `Search Results for "${query}"`,
      currentPage: parseInt(page, 10),
    });
  } catch (error) {
    console.error("Error fetching search results:", error);
    res.status(500).send("Failed to load search results.");
  }
});

app.listen(port, () => {
  console.log(`App is running on port ${port}`);
});
