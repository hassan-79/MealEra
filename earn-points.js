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

    const pointsContainer = document.querySelector('.points-container');
    const params = new URLSearchParams(window.location.search);
    const pointsEarned = params.get('points');
    const currentUserEmail = loggedInUser ? loggedInUser.email : null;

    if (pointsEarned) {
        // Display congratulations message
        pointsContainer.innerHTML = `
            <h1>Congratulations!</h1>
            <p class="points-earned">You earned <span>${pointsEarned}</span> points!</p>
            <a href="list.html" class="back-link">Back to List</a>
            <br>
             <a href="leaderboard.html" class="leaderboard-link">View Leaderboard</a>
        `;
    } else {
        // Default view of the page
        const userPoints = JSON.parse(localStorage.getItem('userPoints')) || {};
        const pointsData = userPoints[currentUserEmail];
        const points = pointsData ? pointsData.total : 0;

        document.getElementById('points-display').textContent = `You have ${points} points.`;
    }
});
