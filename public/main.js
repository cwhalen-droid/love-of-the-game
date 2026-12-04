const teams = [
    { name: 'Arizona Cardinals', code: 'ARI', color: '#97233F' },
    { name: 'Atlanta Falcons', code: 'ATL', color: '#A71930' },
    { name: 'Baltimore Ravens', code: 'BAL', color: '#241773' },
    { name: 'Buffalo Bills', code: 'BUF', color: '#00338D' },
    { name: 'Carolina Panthers', code: 'CAR', color: '#0085CA' },
    { name: 'Chicago Bears', code: 'CHI', color: '#C83803' },
    { name: 'Cincinnati Bengals', code: 'CIN', color: '#FB4F14' },
    { name: 'Cleveland Browns', code: 'CLE', color: '#FF3C00' },
    { name: 'Dallas Cowboys', code: 'DAL', color: '#869397' },
    { name: 'Denver Broncos', code: 'DEN', color: '#FB4F14' },
    { name: 'Detroit Lions', code: 'DET', color: '#0076B6' },
    { name: 'Green Bay Packers', code: 'GB', color: '#FFB612' },
    { name: 'Houston Texans', code: 'HOU', color: '#A71930' },
    { name: 'Indianapolis Colts', code: 'IND', color: '#002C5F' },
    { name: 'Jacksonville Jaguars', code: 'JAX', color: '#006778' },
    { name: 'Kansas City Chiefs', code: 'KC', color: '#E31837' },
    { name: 'Las Vegas Raiders', code: 'LV', color: '#A5ACAF' },
    { name: 'Los Angeles Chargers', code: 'LAC', color: '#0080C6' },
    { name: 'Los Angeles Rams', code: 'LA', color: '#003594' },
    { name: 'Miami Dolphins', code: 'MIA', color: '#008E97' },
    { name: 'Minnesota Vikings', code: 'MIN', color: '#4F2683' },
    { name: 'New England Patriots', code: 'NE', color: '#C60C30' },
    { name: 'New Orleans Saints', code: 'NO', color: '#D3BC8D' },
    { name: 'New York Giants', code: 'NYG', color: '#0B2265' },
    { name: 'New York Jets', code: 'NYJ', color: '#125740' },
    { name: 'Philadelphia Eagles', code: 'PHI', color: '#004C54' },
    { name: 'Pittsburgh Steelers', code: 'PIT', color: '#FFB612' },
    { name: 'San Francisco 49ers', code: 'SF', color: '#AA0000' },
    { name: 'Seattle Seahawks', code: 'SEA', color: '#69BE28' },
    { name: 'Tampa Bay Buccaneers', code: 'TB', color: '#D50A0A' },
    { name: 'Tennessee Titans', code: 'TEN', color: '#4B92DB' },
    { name: 'Washington Commanders', code: 'WAS', color: '#773141' }
];

const teamGrid = document.getElementById('team-grid');

teams.forEach(team => {
    const card = document.createElement('div');
    card.classList.add('team-card');

    const logoCode = team.code === 'LA'
        ? 'lar'
        : team.code.toLowerCase();

    card.innerHTML = `
        <img
            src="https://a.espncdn.com/i/teamlogos/nfl/500/${logoCode}.png"
            alt="${team.name}"
        >
        <h3>${team.name}</h3>
    `;

    card.addEventListener('mouseenter', () => {
        card.style.borderColor = team.color;
        card.style.boxShadow = `0 0 25px ${team.color}50`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.borderColor = '';
        card.style.boxShadow = '';
    });

    card.addEventListener('click', () => {
        localStorage.setItem('selectedTeam', JSON.stringify(team));
        window.location.href = 'dashboard.html';
    });
    teamGrid.appendChild(card);
});