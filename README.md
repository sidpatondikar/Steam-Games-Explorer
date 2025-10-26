# Mongo Project Expedition 60

**ISTE 610 Mongo Project Expedition 60**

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
