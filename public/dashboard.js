const selectedTeam = JSON.parse(localStorage.getItem('selectedTeam'));

if (!selectedTeam) {
    window.location.href = 'index.html#franchises';
} else {
    initializeDashboard();
}

function initializeDashboard() {
    document.documentElement.style.setProperty(
        '--team-color', selectedTeam.color
    );

    document.body.style.setProperty(
        '--team-color', selectedTeam.color
    );

    document.title = `${selectedTeam.name} | Love of the Game`;

    const logoCode = selectedTeam.code === 'LA'
        ? 'lar'
        : selectedTeam.code.toLowerCase();

    const logoUrl = `https://a.espncdn.com/i/teamlogos/nfl/500/${logoCode}.png`;

    document.getElementById('sidebar-logo').src = logoUrl;
    document.getElementById('dashboard-team-logo').src = logoUrl;

    document.getElementById('sidebar-team-name').textContent = selectedTeam.name;
    document.getElementById('dashboard-team-name').textContent = selectedTeam.name;

    loadRoster();
}

// Retrieve players from our REST API

async function loadRoster() {
    try {
        const response = await fetch(
            `/api/players?team=${selectedTeam.code}`
        );

        if (!response.ok) {
            throw new Error('Unable to load roster');
        }

        const players = await response.json();

        updateStatistics(players);
        populatePositions(players);
        displayPlayers(players);

    } catch (error) {
        document.getElementById('roster-status').textContent =
            'Unable to load roster. Please try again.';
    }
}

// Calculate team statistics

function updateStatistics(players) {
    const offensivePositions = [
        'QB', 'RB', 'FB', 'WR', 'TE',
        'OL', 'OT', 'OG', 'C', 'G', 'T'
    ];

    const defensivePositions = [
        'DL', 'DE', 'DT', 'NT', 'LB',
        'OLB', 'ILB', 'MLB', 'CB',
        'DB', 'S', 'FS', 'SS', 'EDGE'
    ];

    const offense = players.filter(player =>
        offensivePositions.includes(player.position)
    ).length;

    const defense = players.filter(player =>
        defensivePositions.includes(player.position)
    ).length;

    const validAges = players.filter(player =>
        Number.isFinite(player.age) && player.age > 0
    );

    const averageAge = validAges.length
        ? validAges.reduce((sum, player) => sum + player.age, 0)
        / validAges.length
        : 0;

    document.getElementById('total-players').textContent = players.length;
    document.getElementById('offense-count').textContent = offense;
    document.getElementById('defense-count').textContent = defense;
    document.getElementById('average-age').textContent =
        validAges.length ? averageAge.toFixed(1) : '--';
}

// Populate position dropdown

function populatePositions(players) {
    const positionFilter = document.getElementById('position-filter');

    positionFilter.innerHTML = '<option value="">All Positions</option>';

    const positions = [...new Set(players.map(player =>
        player.position
    ))].filter(Boolean).sort();

    positions.forEach(position => {
        const option = document.createElement('option');
        option.value = position;
        option.textContent = position;
        positionFilter.appendChild(option);
    });
}

// Display player roster

function displayPlayers(players) {
    const rosterBody = document.getElementById('roster-body');

    rosterBody.innerHTML = '';

    players.forEach(player => {
        const row = document.createElement('tr');

        const playerCell = document.createElement('td');
        const playerInfo = document.createElement('div');
        playerInfo.className = 'player-info';

        const image = document.createElement('img');
        image.src = player.headshot ||
            document.getElementById('sidebar-logo').src;
        image.alt = player.name;
        image.loading = 'lazy';

        image.onerror = () => {
            image.onerror = null;
            image.src = document.getElementById('sidebar-logo').src;
        };

        const name = document.createElement('strong');
        name.textContent = player.name;

        playerInfo.append(image, name);
        playerCell.appendChild(playerInfo);
        row.appendChild(playerCell);

        const values = [
            player.position,
            player.jerseyNumber,
            player.age,
            player.height,
            player.weight ? `${player.weight} lbs` : '--',
            player.college
        ];

        values.forEach((value, index) => {
            const cell = document.createElement('td');

            if (index === 0) {
                const badge = document.createElement('span');
                badge.className = 'position-badge';
                badge.textContent = value || '--';
                cell.appendChild(badge);
            } else {
                cell.textContent = value ?? '--';
            }

            row.appendChild(cell);
        });

        const actions = document.createElement('td');
        const editButton = document.createElement('button');

        editButton.className = 'action-button';
        editButton.textContent = 'Edit';

        editButton.addEventListener('click', () => {
            openEditModal(player);
        });

        const releaseButton = document.createElement('button');

        releaseButton.className = 'action-button release-button';
        releaseButton.textContent = 'Release';

        releaseButton.addEventListener('click', () => {
            releasePlayer(player);
        });

        actions.appendChild(editButton);
        actions.appendChild(releaseButton);
        row.appendChild(actions);

        rosterBody.appendChild(row);
    });

    document.getElementById('roster-status').textContent =
        `Showing ${players.length} players`;
}

const searchInput = document.getElementById('player-search');
const positionFilter = document.getElementById('position-filter');

searchInput.addEventListener('input', filterRoster);
positionFilter.addEventListener('change', filterRoster);

async function filterRoster() {
    const params = new URLSearchParams({
        team: selectedTeam.code
    });

    if (searchInput.value.trim()) {
        params.set('search', searchInput.value.trim());
    }

    if (positionFilter.value) {
        params.set('position', positionFilter.value);
    }

    try {
        const response = await fetch(`/api/players?${params.toString()}`);

        if (!response.ok) {
            throw new Error('Unable to filter roster');
        }

        const players = await response.json();

        displayPlayers(players);

    } catch (error) {
        document.getElementById('roster-status').textContent =
            'Unable to filter players.';
    }
}

const playerModal = document.getElementById('player-modal');
const playerForm = document.getElementById('player-form');
const addPlayerButton = document.getElementById('add-player');

let editingPlayerId = null;

addPlayerButton.disabled = false;

addPlayerButton.addEventListener('click', () => {
    editingPlayerId = null;

    playerForm.reset();

    document.getElementById('modal-title').textContent = 'Add Player';
    document.getElementById('form-error').textContent = '';

    playerModal.classList.remove('hidden');
});

function closeModal() {
    playerModal.classList.add('hidden');
}

document.getElementById('close-modal').addEventListener('click', closeModal);
document.getElementById('cancel-modal').addEventListener('click', closeModal);

playerModal.addEventListener('click', (event) => {
    if (event.target === playerModal) {
        closeModal();
    }
});

playerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const player = {
        name: document.getElementById('player-name').value.trim(),
        team: selectedTeam.code,
        position: document.getElementById('player-position').value,
        jerseyNumber: getNumberValue('player-number'),
        age: getNumberValue('player-age'),
        height: document.getElementById('player-height').value.trim(),
        weight: getNumberValue('player-weight'),
        college: document.getElementById('player-college').value.trim()
    };

    try {
        const response = await fetch(
            editingPlayerId ? `/api/players/${editingPlayerId}` : '/api/players', {
            method: editingPlayerId ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(player)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Unable to save player');
        }

        closeModal();

        searchInput.value = '';
        positionFilter.value = '';

        await loadRoster();

    } catch (error) {
        document.getElementById('form-error').textContent = error.message;
    }
});

function getNumberValue(id) {
    const value = document.getElementById(id).value;
    return value === '' ? null : Number(value);
}

function openEditModal(player) {
    editingPlayerId = player.id;

    document.getElementById('modal-title').textContent = 'Edit Player';
    document.getElementById('form-error').textContent = '';

    document.getElementById('player-name').value = player.name;
    document.getElementById('player-position').value = player.position;
    document.getElementById('player-number').value = player.jerseyNumber ?? '';
    document.getElementById('player-age').value = player.age ?? '';
    document.getElementById('player-height').value = player.height ?? '';
    document.getElementById('player-weight').value = player.weight ?? '';
    document.getElementById('player-college').value = player.college ?? '';

    playerModal.classList.remove('hidden');
}

async function releasePlayer(player) {
    const confirmed = confirm(
        `Release ${player.name} into free agency?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/api/players/${player.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ...player,
                team: 'FA'
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Unable to release player');
        }

        searchInput.value = '';
        positionFilter.value = '';

        await loadRoster();

    } catch (error) {
        alert(error.message);
    }
}