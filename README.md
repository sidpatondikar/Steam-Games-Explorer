# Mongo Project Expedition 60

**ISTE 610 Mongo Project Expedition 60**  


*Goal:* To develop a basic search application that can be used to search games in the Top Games Dataset chosen from SteamDb.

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
    npm install express ejs mongodb dotenv morgan
    ```

3.  **Install Development Dependencies:**
    Install **nodemon** for automatic server restarts during development.
    ```bash
    npm install --save-dev nodemon
    ```
    * (Shorthand: `npm i -D nodemon`)
