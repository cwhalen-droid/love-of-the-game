const selectedTeam = JSON.parse(localStorage.getItem('selectedTeam'));

const searchInput = document.getElementById('free-agent-search');
const positionFilter = document.getElementById('position-filter');
const status = document.getElementById('free-agent-status');

let freeAgents = [];
let signing = false;

// Initialize Free Agency

function initializeFreeAgency() {
    document.body.style.setProperty('--team-color', selectedTeam.color);

    const logoCode = selectedTeam.code === 'LA'
        ? 'lar'
        : selectedTeam.code.toLowerCase();

    const logoUrl = `https://a.espncdn.com/i/teamlogos/nfl/500/${logoCode}.png`;

    document.getElementById('sidebar-logo').src = logoUrl;
    document.getElementById('dashboard-team-logo').src = logoUrl;

    document.getElementById('sidebar-team-name').textContent =
        selectedTeam.name;

    loadFreeAgents();
}

// Retrieve available free agents

async function loadFreeAgents() {
    try {
        const response = await fetch('/api/players?team=FA');

        if (!response.ok) {
            throw new Error('Unable to load free agents');
        }

        freeAgents = await response.json();

        updateStatistics();
        populatePositions();
        displayFreeAgents();

    } catch (error) {
        status.textContent = error.message;
    }
}

// Calculate marketplace statistics

function updateStatistics() {
    const offense = [
        'QB', 'RB', 'FB', 'WR', 'TE',
        'OL', 'OT', 'OG', 'C', 'G', 'T'
    ];

    const defense = [
        'DL', 'DE', 'DT', 'NT', 'LB',
        'OLB', 'ILB', 'MLB', 'CB',
        'DB', 'S', 'FS', 'SS', 'EDGE'
    ];

    const validAges = freeAgents.filter(player =>
        Number.isFinite(player.age) && player.age > 0
    );

    const averageAge = validAges.length
        ? validAges.reduce((sum, player) => sum + player.age, 0)
            / validAges.length
        : 0;

    document.getElementById('available-count').textContent =
        freeAgents.length;

    document.getElementById('offense-count').textContent =
        freeAgents.filter(player =>
            offense.includes(player.position)
        ).length;

    document.getElementById('defense-count').textContent =
        freeAgents.filter(player =>
            defense.includes(player.position)
        ).length;

    document.getElementById('average-age').textContent =
        validAges.length ? averageAge.toFixed(1) : '--';
}

// Populate position filter

function populatePositions() {
    const previousPosition = positionFilter.value;

    positionFilter.innerHTML =
        '<option value="">All Positions</option>';

    const positions = [...new Set(
        freeAgents.map(player => player.position)
    )].filter(Boolean).sort();

    positions.forEach(position => {
        const option = document.createElement('option');

        option.value = position;
        option.textContent = position;

        positionFilter.appendChild(option);
    });

    if (positions.includes(previousPosition)) {
        positionFilter.value = previousPosition;
    }
}

// Display free agent cards

function displayFreeAgents() {
    const grid = document.getElementById('free-agent-grid');

    grid.innerHTML = '';

    const search = searchInput.value.trim().toLowerCase();
    const position = positionFilter.value;

    const filteredPlayers = freeAgents.filter(player => {
        const matchesSearch =
            player.name.toLowerCase().includes(search);

        const matchesPosition =
            !position || player.position === position;

        return matchesSearch && matchesPosition;
    });

    if (filteredPlayers.length === 0) {
        const empty = document.createElement('div');

        empty.className = 'empty-market';

        empty.innerHTML = `
            <h3>No Free Agents Found</h3>
            <p>No available players match your search.</p>
        `;

        grid.appendChild(empty);
    }

    filteredPlayers.forEach(player => {
        const card = document.createElement('div');

        card.className = 'free-agent-card';

        const availability = document.createElement('span');

        availability.className = 'availability-label';
        availability.textContent = '● AVAILABLE';

        const image = document.createElement('img');

        const fallback =
            document.getElementById('sidebar-logo').src;

        image.src = player.headshot || fallback;
        image.alt = player.name;
        image.loading = 'lazy';

        image.onerror = () => {
            image.onerror = null;
            image.src = fallback;
        };

        const name = document.createElement('h3');
        name.textContent = player.name;

        const position = document.createElement('p');

        position.className = 'free-agent-position';
        position.textContent = player.position;

        const details = document.createElement('div');

        details.className = 'free-agent-details';

        const stats = [
            { label: 'Age', value: player.age },
            { label: 'Height', value: player.height },
            { label: 'Weight', value: player.weight }
        ];

        stats.forEach(stat => {
            const item = document.createElement('div');

            const value = document.createElement('strong');
            value.textContent = stat.value ?? '--';

            const label = document.createElement('span');
            label.textContent = stat.label;

            item.append(value, label);
            details.appendChild(item);
        });

        const college = document.createElement('p');

        college.className = 'free-agent-college';
        college.textContent = player.college || 'College unavailable';

        const button = document.createElement('button');

        button.className = 'sign-button';
        button.textContent = 'Sign Player';
        button.disabled = signing;

        button.addEventListener('click', () => {
            signPlayer(player);
        });

        card.append(
            availability,
            image,
            name,
            position,
            details,
            college,
            button
        );

        grid.appendChild(card);
    });

    status.textContent =
        `Showing ${filteredPlayers.length} available free agents`;
}

// Sign a player to your franchise

async function signPlayer(player) {
    if (signing) {
        return;
    }

    const confirmed = confirm(
        `Sign ${player.name} to the ${selectedTeam.name}?`
    );

    if (!confirmed) {
        return;
    }

    signing = true;
    displayFreeAgents();

    try {
        const response = await fetch(`/api/players/${player.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ...player,
                team: selectedTeam.code
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Unable to sign player');
        }

        await loadFreeAgents();

        alert(`${player.name} has signed with the ${selectedTeam.name}!`);

    } catch (error) {
        alert(error.message);

    } finally {
        signing = false;
        displayFreeAgents();
    }
}

searchInput.addEventListener('input', displayFreeAgents);

positionFilter.addEventListener('change', displayFreeAgents);

if (!selectedTeam) {
    window.location.href = 'index.html#franchises';
} else {
    initializeFreeAgency();
}