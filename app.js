/*const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const dbPath = path.join(__dirname, 'cricketMatchDetails.db')

const app = express()
app.use(express.json())

let database = null

const intilize = async () => {
  try {
    database = await open({
      fileName: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running at https://localhost:3000/')
    })
  } catch (error) {
    console.log(`DB Error: ${error.message}`)
    process.exit(1)
  }
}

intilize()

const detailsPlayerToResponseObject = dbObject => {
  return {
    playerId: dbObject.player_id,
    playerName: dbObject.player_name,
  }
}

const matchDetailsToResponseObject = matchDbObject => {
  return {
    matchId: matchDbObject.match_id,
    match: matchDbObject.match,
    year: matchDbObject.year,
  }
}

const playerScoreDetailToResponseObjectTable = scoreObject => {
  return {
    playerMatchId: scoreObject.player_match_id,
    playerId: scoreObject.player_id,
    matchId: scoreObject.match_id,
    score: scoreObject.score,
    fours: scoreObject.fours,
    sixes: scoreObject.sixes,
  }
}

// API 1

app.get('/players/', async (request, response) => {
  const getPlayerTableQuery = `
  SELECT *
  FROM player_details`
  const playerTable = await database.all(getPlayerTableQuery)
  response.send(detailsPlayerToResponseObject(playerTable))
})

// API 2

app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const getPlayerTableQuery = `
  SELECT 
    player_id AS playerId,
    player_name AS playerName

  FROM 
    player_details 
  WHERE 
   player_id = ${playerId};`

  const playerIdArray = await database.get(getPlayerTableQuery)
  response.send(playerIdArray)
})

// API 3

app.put('/players/:playerId/', async (request, response) => {
  const {playerName} = request.body
  const {playerId} = request.params
  const getPlayerUpdateNameQuery = `
   UPDATE 
     player_details
   SET 
    player_name = '${playerName}'
   WHERE 
     player_id = ${playerId};`
  await database.run(getPlayerUpdateNameQuery)
  response.send('Player Details Updated')
})

// API 4

app.get('/matches/:matchId/', async (request, response) => {
  const {matchId} = request.params
  const getSpecificMatchQuery = `
    SELECT
      *
    FROM 
       match_details 
     WHERE 
      match_id = ${matchId};`
  const specificArray = await database.get(getSpecificMatchQuery)
  response.send(matchDetailsToResponseObject(specificArray))
})

//API 5

app.get('/players/:playerId/matches', async (request, response) => {
  const {playerId} = request.params
  const getPlayerTableQuery = ` 
  SELECT 
    match_details.match_id as matchId,
    match_details.match,
    match_details.year
      
  FROM 
  
  match_details INNER JOIN player_match_score 
  ON match_details.match_id = player_match_score.match_id

  WHERE 
    player_match_score.player_id = ${playerId}`

  const allMatchList = await database.all(getPlayerTableQuery)
  response.send(allMatchList)
})

// API 6

app.get('/matches/:matchId/players', async (request, response) => {
  const {matchId} = request.params
  const getPlayerSpecificMatchQuery = `
     SELECT 
      player_details.player_id AS playerId,
      player_details.player_name AS playerName

     FROM 

       player_details INNER JOIN player_match_score
       ON player_details.player_id = player_match_score.player_id

      WHERE 
       player_match_score.match_id  = ${matchId};`
  const specificMarchList = await database.all(getPlayerSpecificMatchQuery)
  response.send(specificMarchList)
})

// API 7

app.get('/players/:playerId/playerScores', async (request, response) => {
  const {playerId} = request.params
  const getPlayerSpecificMatchQuery = `
    SELECT  
      player_details.player_id AS playerId,
      player_details.player_name AS playerName,
      SUM(score) AS totalScore,
      SUM(fours) AS totalFours,
      SUM(sixes) AS totalSixes
     FROM 
       player_details INNER JOIN player_match_score
       ON player_details.player_id = player_match_score.player_id
      WHERE 
       player_id = ${playerId};`
  const listOfArray = await database.get(getPlayerSpecificMatchQuery)
  response.send(listOfArray)
})

module.exports = app*/

const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')

const dbPath = path.join(__dirname, 'cricketMatchDetails.db')

const app = express()
app.use(express.json())

let database = null

// ---------- DB INITIALIZATION ----------
const initialize = async () => {
  try {
    database = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })

    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000')
    })
  } catch (error) {
    console.log(`DB Error: ${error.message}`)
    process.exit(1)
  }
}

initialize()

// ---------- RESPONSE CONVERTERS ----------
const playerResponse = dbObj => ({
  playerId: dbObj.player_id,
  playerName: dbObj.player_name,
})

const matchResponse = dbObj => ({
  matchId: dbObj.match_id,
  match: dbObj.match,
  year: dbObj.year,
})

// ---------- API 1 ----------
// GET all players
app.get('/players/', async (req, res) => {
  const query = `SELECT * FROM player_details`
  const players = await database.all(query)
  res.send(players.map(playerResponse))
})

// ---------- API 2 ----------
// GET player by ID
app.get('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params

  const query = `
    SELECT * FROM player_details
    WHERE player_id = ${playerId};
  `
  const player = await database.get(query)
  res.send(playerResponse(player))
})

// ---------- API 3 ----------
// UPDATE player name
app.put('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const {playerName} = req.body

  const query = `
    UPDATE player_details
    SET player_name = '${playerName}'
    WHERE player_id = ${playerId};
  `
  await database.run(query)
  res.send('Player Details Updated')
})

// ---------- API 4 ----------
// GET match by ID
app.get('/matches/:matchId/', async (req, res) => {
  const {matchId} = req.params

  const query = `
    SELECT * FROM match_details
    WHERE match_id = ${matchId};
  `
  const match = await database.get(query)
  res.send(matchResponse(match))
})

// ---------- API 5 ----------
// GET matches played by player
app.get('/players/:playerId/matches/', async (req, res) => {
  const {playerId} = req.params

  const query = `
    SELECT 
      match_details.match_id,
      match_details.match,
      match_details.year
    FROM match_details
    INNER JOIN player_match_score
      ON match_details.match_id = player_match_score.match_id
    WHERE player_match_score.player_id = ${playerId};
  `
  const matches = await database.all(query)
  res.send(matches.map(matchResponse))
})

// ---------- API 6 ----------
// GET players in a match
app.get('/matches/:matchId/players/', async (req, res) => {
  const {matchId} = req.params

  const query = `
    SELECT 
      player_details.player_id,
      player_details.player_name
    FROM player_details
    INNER JOIN player_match_score
      ON player_details.player_id = player_match_score.player_id
    WHERE player_match_score.match_id = ${matchId};
  `
  const players = await database.all(query)
  res.send(players.map(playerResponse))
})

// ---------- API 7 ----------
// GET player statistics
app.get('/players/:playerId/playerScores/', async (req, res) => {
  const {playerId} = req.params

  const query = `
    SELECT
      player_details.player_id AS playerId,
      player_details.player_name AS playerName,
      SUM(player_match_score.score) AS totalScore,
      SUM(player_match_score.fours) AS totalFours,
      SUM(player_match_score.sixes) AS totalSixes
    FROM player_details
    INNER JOIN player_match_score
      ON player_details.player_id = player_match_score.player_id
    WHERE player_details.player_id = ${playerId}
    GROUP BY player_details.player_id;
  `
  const stats = await database.get(query)
  res.send(stats)
})

module.exports = app
