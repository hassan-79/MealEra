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

    const navToggle = document.querySelector('.nav-toggle');
    const navContainer = document.querySelector('.header-nav-container');
    if (navToggle && navContainer) {
        navToggle.addEventListener('click', () => {
            navContainer.classList.toggle('visible');
            navToggle.classList.toggle('is-active');
        });
    }

    window.addEventListener('resize', () => {
        if (window.innerWidth > 992) {
            navContainer.classList.remove('visible');
            navToggle.classList.remove('is-active');
        }
    });

    const yearSpan = document.getElementById('current-year-footer');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});
