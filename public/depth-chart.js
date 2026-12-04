const selectedTeam = JSON.parse(localStorage.getItem('selectedTeam'));

let roster = [];
let currentUnit = 'offense';
let selectedSlot = null;

let lineup = {
    offense: {},
    defense: {},
    special: {}
};

const formations = {
    offense: [
        { slot: 'WR1', positions: ['WR'], x: 9, y: 25 },
        { slot: 'WR2', positions: ['WR'], x: 91, y: 25 },
        { slot: 'WR3', positions: ['WR'], x: 17, y: 49 },
        { slot: 'LT', positions: ['OT', 'OL', 'T'], x: 23, y: 32 },
        { slot: 'LG', positions: ['OG', 'OL', 'G'], x: 36.5, y: 32 },
        { slot: 'C', positions: ['C', 'OL'], x: 50, y: 32 },
        { slot: 'RG', positions: ['OG', 'OL', 'G'], x: 63.5, y: 32 },
        { slot: 'RT', positions: ['OT', 'OL', 'T'], x: 77, y: 32 },
        { slot: 'TE', positions: ['TE'], x: 83, y: 49 },
        { slot: 'QB', positions: ['QB'], x: 50, y: 57 },
        { slot: 'RB', positions: ['RB', 'FB'], x: 50, y: 81 }
    ],

    defense: [
        { slot: 'DE1', positions: ['DE', 'DL', 'EDGE'], x: 20, y: 25 },
        { slot: 'DT1', positions: ['DT', 'DL', 'NT'], x: 40, y: 25 },
        { slot: 'DT2', positions: ['DT', 'DL', 'NT'], x: 60, y: 25 },
        { slot: 'DE2', positions: ['DE', 'DL', 'EDGE'], x: 80, y: 25 },
        { slot: 'LB1', positions: ['LB', 'OLB', 'ILB', 'MLB'], x: 25, y: 50 },
        { slot: 'MLB', positions: ['LB', 'ILB', 'MLB'], x: 50, y: 50 },
        { slot: 'LB2', positions: ['LB', 'OLB', 'ILB', 'MLB'], x: 75, y: 50 },
        { slot: 'CB1', positions: ['CB', 'DB'], x: 10, y: 70 },
        { slot: 'CB2', positions: ['CB', 'DB'], x: 90, y: 70 },
        { slot: 'FS', positions: ['FS', 'S', 'DB'], x: 35, y: 85 },
        { slot: 'SS', positions: ['SS', 'S', 'DB'], x: 65, y: 85 }
    ],

    special: [
        { slot: 'K', positions: ['K'], x: 25, y: 35 },
        { slot: 'P', positions: ['P'], x: 75, y: 35 },
        { slot: 'LS', positions: ['LS'], x: 50, y: 55 },
        { slot: 'KR', positions: ['WR', 'RB', 'CB', 'DB'], x: 25, y: 80 },
        { slot: 'PR', positions: ['WR', 'RB', 'CB', 'DB'], x: 75, y: 80 }
    ]
};

function getLogo() {
    const code = selectedTeam.code === 'LA'
        ? 'lar'
        : selectedTeam.code.toLowerCase();

    return `https://a.espncdn.com/i/teamlogos/nfl/500/${code}.png`;
}

// Initialize the page

async function initializeDepthChart() {
    document.body.style.setProperty(
        '--team-color', selectedTeam.color
    );

    document.getElementById('sidebar-team-name').textContent =
        selectedTeam.name;

    document.getElementById('field-team-name').textContent =
        selectedTeam.name;

    document.getElementById('sidebar-logo').src = getLogo();
    document.getElementById('dashboard-team-logo').src = getLogo();

    try {
        const response = await fetch(
            `/api/players?team=${selectedTeam.code}`
        );

        if (!response.ok) {
            throw new Error('Unable to load roster');
        }

        roster = await response.json();

        await loadSavedLineup();

    } catch (error) {
        document.getElementById('depth-status').textContent =
            error.message;
    }
}

// Create player headshots

function createHeadshot(player) {
    const image = document.createElement('img');

    image.src = player?.headshot || getLogo();
    image.alt = player?.name || 'Empty position';

    image.onerror = () => {
        image.onerror = null;
        image.src = getLogo();
    };

    return image;
}

// Display the formation

function renderFormation() {
    const container = document.getElementById('formation-players');

    container.innerHTML = '';

    formations[currentUnit].forEach(position => {
        const playerId = lineup[currentUnit][position.slot];

        const player = roster.find(p => p.id === playerId);

        const card = document.createElement('button');

        card.className = 'field-player';
        card.style.left = `${position.x}%`;
        card.style.top = `${position.y}%`;

        if (selectedSlot === position.slot) {
            card.classList.add('selected');
        }

        const label = document.createElement('span');

        label.className = 'field-position';
        label.textContent = position.slot;

        const name = document.createElement('span');

        name.className = 'field-player-name';
        name.textContent = player
            ? player.name
            : 'Select Player';

        card.append(label, createHeadshot(player), name);

        card.addEventListener('click', () => {
            selectedSlot = position.slot;

            renderFormation();
            displayEligiblePlayers(position);
        });

        container.appendChild(card);
    });
}

// Display players eligible for a position

function displayEligiblePlayers(position) {
    const container = document.getElementById('eligible-players');

    container.innerHTML = '';

    document.getElementById('selected-position-title').textContent =
        position.slot;

    document.getElementById('position-description').textContent =
        `Choose your starter at ${position.slot}.`;

    const eligible = roster.filter(player =>
        position.positions.includes(player.position)
    );

    if (!eligible.length) {
        container.textContent = 'No eligible players available.';
        return;
    }

    eligible.forEach(player => {
        const button = document.createElement('button');

        button.className = 'eligible-player';

        if (lineup[currentUnit][position.slot] === player.id) {
            button.classList.add('selected');
        }

        const info = document.createElement('div');

        const name = document.createElement('h3');
        name.textContent = player.name;

        const details = document.createElement('p');

        details.textContent =
            `${player.position} | #${player.jerseyNumber ?? '--'}`;

        info.append(name, details);

        button.append(createHeadshot(player), info);

        button.addEventListener('click', () => {
            const assignments = lineup[currentUnit];

            // Prevent duplicate starters within the same unit

            Object.keys(assignments).forEach(slot => {
                if (assignments[slot] === player.id) {
                    delete assignments[slot];
                }
            });

            assignments[position.slot] = player.id;

            renderFormation();
            displayEligiblePlayers(position);

            document.getElementById('depth-status').textContent =
                `${player.name} assigned to ${position.slot}`;
        });

        container.appendChild(button);
    });
}

// Automatically assign available players

function autoFillLineup() {
    const usedPlayers = new Set();

    lineup[currentUnit] = {};

    formations[currentUnit].forEach(position => {
        const player = roster.find(p =>
            position.positions.includes(p.position) &&
            !usedPlayers.has(p.id)
        );

        if (player) {
            lineup[currentUnit][position.slot] = player.id;
            usedPlayers.add(player.id);
        }
    });

    selectedSlot = null;

    clearSelection();
    renderFormation();

    document.getElementById('depth-status').textContent =
        'Lineup automatically generated.';
}

function clearSelection() {
    document.getElementById('eligible-players').innerHTML = '';

    document.getElementById('selected-position-title').textContent =
        'Select a Position';

    document.getElementById('position-description').textContent =
        'Click a position on the field to assign a player.';
}

// Switch between offense, defense and special teams

document.querySelectorAll('.depth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.depth-tab').forEach(button => {
            button.classList.remove('active');
        });

        tab.classList.add('active');

        currentUnit = tab.dataset.unit;
        selectedSlot = null;

        const titles = {
            offense: 'Offensive Formation',
            defense: 'Defensive Formation',
            special: 'Special Teams'
        };

        document.getElementById('formation-title').textContent =
            titles[currentUnit];

        clearSelection();

        if (Object.keys(lineup[currentUnit]).length === 0) {
            autoFillLineup();
        } else {
            renderFormation();
        }
    });
});

document.getElementById('auto-fill')
    .addEventListener('click', autoFillLineup);

if (!selectedTeam) {
    window.location.href = 'index.html#franchises';
} else {
    initializeDepthChart();
}

async function loadSavedLineup() {
    const response = await fetch(
        `/api/depth-charts/${selectedTeam.code}`
    );

    if (!response.ok) {
        throw new Error('Unable to load saved lineup');
    }

    lineup = await response.json();

    if (Object.keys(lineup[currentUnit]).length === 0) {
        autoFillLineup();
    } else {
        renderFormation();

        document.getElementById('depth-status').textContent =
            'Saved lineup loaded successfully.';
    }

    document.getElementById('save-lineup').disabled = false;
}

async function saveLineup() {
    const button = document.getElementById('save-lineup');
    const status = document.getElementById('depth-status');

    button.disabled = true;
    button.textContent = 'Saving...';

    try {
        const response = await fetch(
            `/api/depth-charts/${selectedTeam.code}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    unit: currentUnit,
                    assignments: lineup[currentUnit]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Unable to save lineup');
        }

        status.textContent = 'Lineup saved successfully!';
        status.style.color = '#4ade80';

    } catch (error) {
        status.textContent = error.message;
        status.style.color = '#ef4444';

    } finally {
        button.disabled = false;
        button.textContent = 'Save Lineup';
    }
}

document.getElementById('save-lineup')
    .addEventListener('click', saveLineup);