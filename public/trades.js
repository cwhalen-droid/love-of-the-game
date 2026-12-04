
const selectedTeam = JSON.parse(localStorage.getItem('selectedTeam'));

const teamCodes = [
    'ARI', 'ATL', 'BAL', 'BUF', 'CAR', 'CHI', 'CIN', 'CLE',
    'DAL', 'DEN', 'DET', 'GB', 'HOU', 'IND', 'JAX', 'KC',
    'LV', 'LAC', 'LA', 'MIA', 'MIN', 'NE', 'NO', 'NYG',
    'NYJ', 'PHI', 'PIT', 'SF', 'SEA', 'TB', 'TEN', 'WAS'
];

const teamNames = [
    'Arizona Cardinals', 'Atlanta Falcons', 'Baltimore Ravens',
    'Buffalo Bills', 'Carolina Panthers', 'Chicago Bears',
    'Cincinnati Bengals', 'Cleveland Browns', 'Dallas Cowboys',
    'Denver Broncos', 'Detroit Lions', 'Green Bay Packers',
    'Houston Texans', 'Indianapolis Colts', 'Jacksonville Jaguars',
    'Kansas City Chiefs', 'Las Vegas Raiders',
    'Los Angeles Chargers', 'Los Angeles Rams', 'Miami Dolphins',
    'Minnesota Vikings', 'New England Patriots', 'New Orleans Saints',
    'New York Giants', 'New York Jets', 'Philadelphia Eagles',
    'Pittsburgh Steelers', 'San Francisco 49ers', 'Seattle Seahawks',
    'Tampa Bay Buccaneers', 'Tennessee Titans', 'Washington Commanders'
];

let ownPlayers = [];
let partnerPlayers = [];

let outgoingPlayer = null;
let incomingPlayer = null;

let partnerCode = '';
let trading = false;

const partnerSelect = document.getElementById('trade-partner');
const executeButton = document.getElementById('execute-trade');
const tradeStatus = document.getElementById('trade-status');

function getLogo(code) {
    const logoCode = code === 'LA' ? 'lar' : code.toLowerCase();

    return `https://a.espncdn.com/i/teamlogos/nfl/500/${logoCode}.png`;
}

// Initialize the Trade Center

function initializeTrades() {
    document.body.style.setProperty('--team-color', selectedTeam.color);

    document.getElementById('sidebar-team-name').textContent =
        selectedTeam.name;

    document.getElementById('own-team-name').textContent =
        selectedTeam.name;

    document.getElementById('sidebar-logo').src =
        getLogo(selectedTeam.code);

    document.getElementById('dashboard-team-logo').src =
        getLogo(selectedTeam.code);

    document.getElementById('own-team-logo').src =
        getLogo(selectedTeam.code);

    document.getElementById('partner-team-logo').style.visibility =
        'hidden';

    teamCodes.forEach((code, index) => {
        if (code !== selectedTeam.code) {
            const option = document.createElement('option');

            option.value = code;
            option.textContent = teamNames[index];

            partnerSelect.appendChild(option);
        }
    });

    loadOwnRoster();
}

// Retrieve rosters from our API

async function fetchRoster(team) {
    const response = await fetch(`/api/players?team=${team}`);

    if (!response.ok) {
        throw new Error('Unable to load roster');
    }

    return response.json();
}

async function loadOwnRoster() {
    try {
        ownPlayers = await fetchRoster(selectedTeam.code);
        renderRosters();
    } catch (error) {
        tradeStatus.textContent = error.message;
    }
}

partnerSelect.addEventListener('change', async () => {
    partnerCode = partnerSelect.value;
    incomingPlayer = null;
    partnerPlayers = [];

    updateTradePreview();
    renderRosters();

    const logo = document.getElementById('partner-team-logo');

    if (!partnerCode) {
        logo.style.visibility = 'hidden';

        document.getElementById('partner-team-name').textContent =
            'Select Team';

        return;
    }

    const requestedTeam = partnerCode;

    logo.src = getLogo(partnerCode);
    logo.style.visibility = 'visible';

    document.getElementById('partner-team-name').textContent =
        teamNames[teamCodes.indexOf(partnerCode)];

    try {
        const players = await fetchRoster(requestedTeam);

        if (partnerCode === requestedTeam) {
            partnerPlayers = players;
            renderRosters();
        }
    } catch (error) {
        tradeStatus.textContent = error.message;
    }
});

// Display selectable player cards

function renderRosters() {
    renderPlayers(ownPlayers, 'own');
    renderPlayers(partnerPlayers, 'partner');
}

function renderPlayers(players, side) {
    const container = document.getElementById(`${side}-roster`);

    const search = document.getElementById(`${side}-player-search`)
        .value.toLowerCase();

    container.innerHTML = '';

    const filteredPlayers = players.filter(player =>
        player.name.toLowerCase().includes(search)
    );

    filteredPlayers.forEach(player => {
        const card = document.createElement('button');

        card.className = 'trade-player';
        card.disabled = trading;

        const selected = side === 'own'
            ? outgoingPlayer
            : incomingPlayer;

        if (selected && selected.id === player.id) {
            card.classList.add('selected');
        }

        const image = document.createElement('img');

        image.src = player.headshot || getLogo(player.team);
        image.alt = player.name;
        image.loading = 'lazy';

        image.onerror = () => {
            image.onerror = null;
            image.src = getLogo(player.team);
        };

        const info = document.createElement('div');
        info.className = 'trade-player-info';

        const name = document.createElement('h3');
        name.textContent = player.name;

        const details = document.createElement('p');

        details.textContent =
            `${player.position} | #${player.jerseyNumber ?? '--'} | Age ${player.age ?? '--'}`;

        info.append(name, details);
        card.append(image, info);

        card.addEventListener('click', () => {
            if (side === 'own') {
                outgoingPlayer =
                    outgoingPlayer?.id === player.id ? null : player;
            } else {
                incomingPlayer =
                    incomingPlayer?.id === player.id ? null : player;
            }

            tradeStatus.textContent = '';

            renderRosters();
            updateTradePreview();
        });

        container.appendChild(card);
    });
}

// Player search

document.getElementById('own-player-search')
    .addEventListener('input', renderRosters);

document.getElementById('partner-player-search')
    .addEventListener('input', renderRosters);

// Update the proposed trade

function updateTradePreview() {
    showSelectedPlayer('outgoing-player', outgoingPlayer);
    showSelectedPlayer('incoming-player', incomingPlayer);

    executeButton.disabled =
        trading || !outgoingPlayer || !incomingPlayer;
}

function showSelectedPlayer(elementId, player) {
    const container = document.getElementById(elementId);

    container.innerHTML = '';

    if (!player) {
        container.textContent = 'No player selected';
        return;
    }

    const image = document.createElement('img');

    image.src = player.headshot || getLogo(player.team);
    image.alt = player.name;

    image.onerror = () => {
        image.onerror = null;
        image.src = getLogo(player.team);
    };

    const name = document.createElement('h3');
    name.textContent = player.name;

    const details = document.createElement('span');
    details.textContent = `${player.position} | ${player.team}`;

    container.append(image, name, details);
}

// Execute the trade through our REST API

executeButton.addEventListener('click', async () => {
    if (trading || !outgoingPlayer || !incomingPlayer) {
        return;
    }

    const confirmed = confirm(
        `Trade ${outgoingPlayer.name} for ${incomingPlayer.name}?`
    );

    if (!confirmed) {
        return;
    }

    trading = true;

    executeButton.disabled = true;
    executeButton.textContent = 'Processing Trade...';
    partnerSelect.disabled = true;

    renderRosters();

    tradeStatus.className = '';
    tradeStatus.textContent = '';

    try {
        const response = await fetch('/api/trades', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                player1Id: outgoingPlayer.id,
                player2Id: incomingPlayer.id
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Trade failed');
        }

        tradeStatus.textContent =
            `TRADE COMPLETE: ${outgoingPlayer.name} traded for ${incomingPlayer.name}!`;

        tradeStatus.className = 'trade-success';

        outgoingPlayer = null;
        incomingPlayer = null;

        try {
            ownPlayers = await fetchRoster(selectedTeam.code);
            partnerPlayers = await fetchRoster(partnerCode);

            renderRosters();
        } catch (error) {
            ownPlayers = [];
            partnerPlayers = [];

            tradeStatus.textContent +=
                ' Refresh the page to view your updated rosters.';
        }

    } catch (error) {
        tradeStatus.textContent = error.message;
        tradeStatus.className = 'trade-error';

    } finally {
        trading = false;

        partnerSelect.disabled = false;
        executeButton.textContent = 'Execute Trade';

        renderRosters();
        updateTradePreview();
    }
});

if (!selectedTeam) {
    window.location.href = 'index.html#franchises';
} else {
    initializeTrades();
}
