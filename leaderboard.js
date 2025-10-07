document.addEventListener('DOMContentLoaded', () => {
    const navLinksContainer = document.getElementById('nav-links');
    const userSessionContainer = document.getElementById('user-session');
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

    if (loggedInUser) {
        const currentPage = window.location.pathname.split('/').pop();
        const navLinks = [
            { href: "home.html", text: "Home" },
            { href: "add.html", text: "Add" },
            { href: "list.html", text: "List" },
            { href: "nutrition.html", text: "Nutrition" },
            { href: "ai-bmi.html", text: "AI Diet" },
            { href: "ngos.html", text: "NGOs" },
            { href: "leaderboard.html", text: "Leaderboard" },
            { href: "about.html", text: "About Us" }
        ];
        navLinksContainer.innerHTML = navLinks.map(link => `
            <li><a href="${link.href}" data-text="${link.text}" class="${currentPage === link.href ? 'active' : ''}"><span>${link.text}</span></a></li>
        `).join('');
        userSessionContainer.innerHTML = `
            <a href="profile.html">Hi, ${loggedInUser.name}</a>
            <button id="logout-btn" class="cta-button">Logout</button>
        `;
        document.getElementById('logout-btn').addEventListener('click', () => {
            localStorage.removeItem('loggedInUser');
            window.location.href = 'index.html';
        });
    } else {
        if (!window.location.pathname.includes('index.html')) {
            window.location.href = 'index.html';
            return;
        }
    }

    // --- Leaderboard Logic ---
    const topThreeContainer = document.getElementById("top-three-container");
    const leaderboardTableBody = document.querySelector("#leaderboard-table tbody");
    const emptyMessage = document.getElementById("empty-leaderboard-message");

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const userPoints = JSON.parse(localStorage.getItem("userPoints")) || {};

    const leaderboardData = users.map(user => {
        const raw = userPoints[user.email];
        const pts = typeof raw === 'number' ? raw : (raw && typeof raw.total === 'number' ? raw.total : 0);
        return { name: user.name, points: pts };
    });

    // Sort users by points in descending order
    leaderboardData.sort((a, b) => b.points - a.points);

    if (leaderboardData.length === 0) {
        emptyMessage.style.display = 'block';
        document.getElementById('leaderboard-table').style.display = 'none';
    } else {
        // Top 3 Players
        const topThree = leaderboardData.slice(0, 3);
        topThree.forEach((user, index) => {
            const playerCard = document.createElement('div');
            playerCard.className = `top-player rank-${index + 1}`;
            playerCard.innerHTML = `
                <div class="rank">${index + 1}</div>
                <div class="name">${user.name}</div>
                <div class="points">${user.points} pts</div>
            `;
            topThreeContainer.appendChild(playerCard);
        });

        // Other Players
        const otherPlayers = leaderboardData.slice(3);
        otherPlayers.forEach((user, index) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${index + 4}</td>
                <td>${user.name}</td>
                <td>${user.points}</td>
            `;
            leaderboardTableBody.appendChild(row);
        });
    }
});




