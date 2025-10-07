document.addEventListener('DOMContentLoaded', async () => {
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

    // --- Nutrition Search Logic ---
    const mealForm = document.getElementById("mealForm");
    const foodNameInput = document.querySelector('input[placeholder="Search Food Name"]');
    const nutritionResultDiv = document.getElementById("nutritionResult");
    const suggestionsContainer = document.getElementById("nutrition-suggestions");
    const quantityInput = document.getElementById('quantityInput');

    let mealsNutritionData = [];

    try {
        const response = await fetch('1000-meal-nutritions.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        mealsNutritionData = await response.json();
    } catch (error) {
        console.error('Error fetching meals nutrition data:', error);
        nutritionResultDiv.innerHTML = `<p class="error">Could not load nutrition data. Please try again later. Details: ${error.message}</p>`;
        nutritionResultDiv.style.display = 'block';
    }

    foodNameInput.addEventListener('input', () => {
        const inputText = foodNameInput.value.trim().toLowerCase();
        suggestionsContainer.innerHTML = '';

        if (inputText.length === 0) {
            suggestionsContainer.style.display = 'none';
            return;
        }

        const suggestions = mealsNutritionData.filter(item => item.meal_name.toLowerCase().includes(inputText)).slice(0, 5);

        if (suggestions.length > 0) {
            suggestions.forEach(item => {
                const suggestionDiv = document.createElement('div');
                suggestionDiv.textContent = item.meal_name;
                suggestionDiv.classList.add('suggestion-item');
                suggestionDiv.addEventListener('click', () => {
                    foodNameInput.value = item.meal_name;
                    suggestionsContainer.innerHTML = '';
                    suggestionsContainer.style.display = 'none';
                    // Programmatically trigger form submission
                    mealForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                });
                suggestionsContainer.appendChild(suggestionDiv);
            });
            suggestionsContainer.style.display = 'block';
        } else {
            suggestionsContainer.style.display = 'none';
        }
    });
    
    mealForm.addEventListener("submit", function(e) {
        e.preventDefault();
        
        const foodName = foodNameInput.value.trim().toLowerCase();
        const quantity = parseFloat(quantityInput.value);

        if (isNaN(quantity) || quantity <= 0) {
            nutritionResultDiv.innerHTML = '<p class="error">Please enter a valid positive quantity.</p>';
            nutritionResultDiv.style.display = 'block';
            return;
        }

        const meal = mealsNutritionData.find(m => m.meal_name.toLowerCase() === foodName);

        if (meal) {
            const adjustedCalories = meal.calories * quantity;
            const adjustedProtein = meal.protein_g * quantity;
            const adjustedCarbs = meal.carbs_g * quantity;
            const adjustedFats = meal.fats_g * quantity;

            nutritionResultDiv.innerHTML = `
                <h3>${meal.meal_name} (x${quantity})</h3>
                <ul>
                    <li><strong>Calories:</strong> ${adjustedCalories.toFixed(2)} kcal</li>
                    <li><strong>Protein:</strong> ${adjustedProtein.toFixed(2)}g</li>
                    <li><strong>Carbohydrates:</strong> ${adjustedCarbs.toFixed(2)}g</li>
                    <li><strong>Fats:</strong> ${adjustedFats.toFixed(2)}g</li>
                </ul>
            `;
            nutritionResultDiv.style.display = 'block';
        } else {
            nutritionResultDiv.innerHTML = `<p class="not-found">Sorry, we don't have nutrition information for "${foodNameInput.value}".</p>`;
            nutritionResultDiv.style.display = 'block';
        }
    });
});