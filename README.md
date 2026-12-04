
# Love of the Game (LOTG)

## Project Description

Love of the Game is an NFL General Manager simulator that allows users to take control of any of the 32 NFL franchises. Users can manage rosters, create and edit players, complete trades, release and sign free agents, and customize their starting lineups.

The main focus of this project is a database-backed REST API that manages player information and team operations.

## Technologies Used

- Node.js
- Express.js
- SQLite
- JavaScript
- HTML
- CSS
- CSV Parser
- Thunder Client

## Database

The application uses SQLite to permanently store information.

### Players Table

- id
- name
- team
- position
- jerseyNumber
- age
- height
- weight
- college
- headshot

### Depth Charts Table

- id
- team
- unit
- slot
- playerId

The database was initially populated with 1,679 NFL players from a CSV dataset.

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/players | Retrieve all players |
| GET | /api/players/:id | Retrieve a specific player |
| POST | /api/players | Create a player |
| PUT | /api/players/:id | Update a player |
| DELETE | /api/players/:id | Delete a player |
| POST | /api/trades | Execute a player trade |
| GET | /api/depth-charts/:team | Retrieve a saved lineup |
| PUT | /api/depth-charts/:team | Save a lineup |

The player API also supports filtering by team, position, and player name.

## Additional Features

- All 32 NFL franchises
- Interactive roster management
- Player search and filtering
- Trade center
- Free agency system
- Interactive offensive and defensive formations
- Special teams management
- Persistent starting lineups
- Input validation and error handling
- Database transactions for trades and lineup updates
- Dynamic team colors and logos

## How to Run

1. Clone the repository.
2. Open the project folder in a terminal.
3. Install the required dependencies:

   npm install

4. Import the NFL roster data into SQLite:

   node database/importPlayers.js

5. Start the server:

   node app.js

6. Open http://localhost:5000 in a web browser.

Note: The import command initializes the player database. Running it again will reset the player rosters and remove previous roster changes.


## Testing

The REST API was tested using Thunder Client. Player creation, retrieval, editing, deletion, filtering, trades, and lineup management were tested.

The application was also tested through the frontend to make sure roster changes and saved lineups remained in the database after refreshing the website and restarting the server.

## Challenges

One of the biggest challenges was importing and organizing the NFL player dataset into SQLite. Another challenge was making sure trades, free agency, and depth chart changes remained consistent across different parts of the application.

Connecting the frontend to the REST API and keeping the database updated was also an important part of the development process.

## Future Improvements

- Salary cap management
- Player ratings and attributes
- Draft picks and NFL Draft simulation
- Multiple-player trades
- Season and game simulation
- User accounts and separate franchise saves

## Disclaimer

Love of the Game is an unofficial educational project and is not affiliated with the NFL. All roster changes and transactions take place within the simulator.


## Data Source and Attribution

NFL roster data was obtained from nflverse.

Source: https://github.com/nflverse/nflverse-data/releases/tag/rosters

License: Creative Commons Attribution 4.0 International (CC BY 4.0)

https://creativecommons.org/licenses/by/4.0/

The original dataset is included in the data folder. Active players are filtered and imported into SQLite for use within the simulator.
