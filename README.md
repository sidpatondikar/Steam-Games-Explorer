# Steam Games Explorer

**Author: Siddharth Patondikar**


---

## 📊 Dataset

### Source  
The dataset is from [SteamDB’s Top Games Ratings](https://steamdb.info/stats/gameratings/?min_reviews=5000), which provides comprehensive statistics for all steam games.

### Description  
The dataset includes metadata for top-rated games such as:  
- **App ID, Name, Developer, and Publisher**  
- **Average and Median Playtime (lifetime and 2 weeks)**  
- **Peak and Current Concurrent Players (CCU)**  
- **Ratings, Reviews, and Follower Counts**  
- **Supported Languages and Tags (e.g., Action, RPG, Simulation)**  

---

## 1. Technology Stack

Our project uses the following technology stack:  

- **MongoDB** — Chosen as our primary database for its native support for complex JSON structures, and built-in **geospatial query capabilities** and it's what the project is for. 
- **Node.js + NPM (Express.js)** — used to build a lightweight **web search application**. Node integrates smoothly with MongoDB via its official driver.


---

## 2. Process

We **scraped the dataset ourselves** using a mix of **SteamDB APIs** and **Selenium automation scripts**.  
The resulting data covers Steam’s top-rated games along with user reviews and metadata.

Key steps taken:
- Extracted data from multiple Steam sources.  
- Cleaned and merged records to ensure each game was uniquely represented.    
- Some games lacked **publisher addresses**, which made it difficult to create geospatial features — this required manual addition from additional API lookups.

After preprocessing, the final dataset was imported into MongoDB as two collections:
- `Games` → for all game-level information (ratings, playtime, peak players, etc.)  
- `Reviews` → for reviews associated with each game.  

---


## 3. Volume

Below are the document counts for each collection (via `countDocuments()`):

| Collection | Document Count |
|-------------|----------------|
| `Games` | 3,230 |
| `Reviews` | 45,501 |

![Volume Screenshot](./Volume.jpeg)

---

## 4. MongoDB Functionalites

This project is designed to demonstrate **MongoDB as the backbone** of a real-world data application.

| Capability | Implementation Details |
|-------------|------------------------|
| **Schema Design** | Two main collections — `Games` and `Reviews` — modeled to capture one-to-many relationships between games and user comments. |
| **Aggregation Pipelines** | Used to compute game insights like average playtime, top 10 by rating, and most reviewed titles using `$group`, `$sort`, and `$lookup`. |
| **Geospatial Queries** | Added real-world publisher coordinates and a 2dsphere index, enabling `$near` and `$geoWithin` searches to locate publishers regionally. |
| **GridFS Image Storage** | Integrated **MongoDB GridFS** to store and serve game cover images and thumbnails efficiently through Node’s streaming API. |
| **User Comments** | Implemented a separate `Comments` collection linked to `GameID`, enabling users to post and retrieve discussion threads per game. |
| **Text Indexing & Search** | Created text indexes across name, tags, and genres to enable keyword-based fuzzy search. |
| **Data Cleaning & ETL** | Extracted and enriched game metadata using APIs and Selenium scripts before importing into MongoDB. |


---

## 5. App Images

### Landing Page
- Contains Games attributes + game image (stored in GridFS in mongo)

![alt text](image.png)

- Geo spatial functionality to search games made near the selected location

![alt text](image-3.png)

### Reviews Page
- Contains metadata of games along with review data : reviewer username, date, location, review
- Also has geo spatial functionality for reviews

![alt text](image-2.png)

### Comments
- Functionality to add comments via mongo user authentication

![alt text](image-4.png)

---

## ⚙️ Setting Up Environment

### Prerequisites

Make sure you have **npm** (Node Package Manager) and **MongoDB** installed on your system.

**Check Versions:**
To verify your installations, run the following commands in your terminal:

* `npm -v`
* `node -v`
* `mongodb -v` (or `mongo -v`)

### Installation Steps

Once you have cloned the repository, navigate into the project folder in your terminal and follow these steps:

1.  **Initialize the project:**
    ```bash
    npm init -y
    ```

2.  **Install Production Dependencies:**
    Install **express**, **ejs**, **mongodb**, **dotenv**, and **morgan**.
    ```bash
    npm install express ejs mongodb dotenv morgan express-session
    ```

3.  **Install Development Dependencies:**
    Install **nodemon** for automatic server restarts during development.
    ```bash
    npm install --save-dev nodemon
    ```
    * (Shorthand: `npm i -D nodemon`)
