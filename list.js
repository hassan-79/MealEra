document.addEventListener('DOMContentLoaded', () => {
    // --- Meal List Logic ---
    const mealListDiet = document.getElementById("mealListDiet");
    const mealListUser = document.getElementById("mealListUser");
    const emptyMessage = document.getElementById("emptyMessage");

    // Anti-cheat: Generate and store a token
    const saveToken = `token-${Date.now()}-${Math.random()}`;
    sessionStorage.setItem('saveToken', saveToken);

    function applyExpiryPenalties() {
        let meals = JSON.parse(localStorage.getItem("meals")) || [];
        let userPoints = JSON.parse(localStorage.getItem("userPoints")) || {};
        const currentUserEmail = JSON.parse(localStorage.getItem('loggedInUser')).email;
        let pointsDeducted = 0;

        meals.forEach(meal => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const expiry = new Date(meal.expiryDate);
            const isExpired = expiry < today;

            if (isExpired && !meal.penalizedForExpiry) {
                if (!userPoints[currentUserEmail]) {
                    userPoints[currentUserEmail] = { total: 0, history: [] };
                }
                userPoints[currentUserEmail].total -= 5;
                if (userPoints[currentUserEmail].total < 0) {
                    userPoints[currentUserEmail].total = 0;
                }
                meal.penalizedForExpiry = true;
                pointsDeducted += 5;
            }
        });

        if (pointsDeducted > 0) {
            localStorage.setItem("meals", JSON.stringify(meals));
            localStorage.setItem("userPoints", JSON.stringify(userPoints));
            alert(`You lost ${pointsDeducted} points because some items expired.`);
        }
    }

    function getStatus(expiryDate) {
        if (!expiryDate || expiryDate === "Not Mentioned") {
            return {
                className: '', 
                text: 'Expiry not mentioned'
            };
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const expiry = new Date(expiryDate);
        expiry.setHours(0, 0, 0, 0);
        const diffTime = expiry.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let text = `Expires on: ${expiry.toLocaleDateString()}`;

        if (diffDays > 5) {
            return { className: 'green', text };
        } else if (diffDays >= 3 && diffDays <= 5) {
            return { className: 'yellow', text };
        } else if (diffDays >= 0 && diffDays < 3) {
            if (diffDays === 0) text = `Expires today`;
            else if (diffDays === 1) text = `Expires tomorrow`;
            else text = `Expires in ${diffDays} days`;
            return { className: 'red', text };
        } else {
            text = `Expired on ${expiry.toLocaleDateString()}`;
            return { className: 'red', text };
        }
    }

    function normalizeMeals(rawMeals) {
        const seenIds = new Set();
        const out = [];
        for (const m of rawMeals) {
            if (!m || typeof m.foodName !== 'string' || !m.foodName.trim()) continue;
            if (m.id == null) m.id = Date.now() + Math.floor(Math.random() * 1000);
            if (seenIds.has(m.id)) continue;
            seenIds.add(m.id);
            out.push(m);
        }
        // Diet items first
        out.sort((a, b) => {
            const ad = a.source === 'diet' ? 0 : 1;
            const bd = b.source === 'diet' ? 0 : 1;
            if (ad !== bd) return ad - bd;
            // Earlier expiry first (unknown last)
            const ax = a.expiryDate && a.expiryDate !== 'Not Mentioned' ? new Date(a.expiryDate).getTime() : Infinity;
            const bx = b.expiryDate && b.expiryDate !== 'Not Mentioned' ? new Date(b.expiryDate).getTime() : Infinity;
            return ax - bx;
        });
        return out;
    }

    function purgeOldMeals() {
        const now = Date.now();
        const ONE_DAY = 24 * 60 * 60 * 1000;
        let meals = JSON.parse(localStorage.getItem("meals")) || [];
        let changed = false;
        meals = meals.map(m => {
            if (!m.createdAt) { m.createdAt = now; changed = true; }
            return m;
        }).filter(m => {
            const age = now - (m.createdAt || now);
            if (age > ONE_DAY) { changed = true; return false; }
            return true;
        });
        if (changed) localStorage.setItem("meals", JSON.stringify(meals));
    }

    function renderInto(ul, meals) {
        ul.innerHTML = '';
        meals.forEach(meal => {
            const status = getStatus(meal.expiryDate);
            const listItem = document.createElement("li");
            listItem.className = "meal-item";

            let actionButton = '';
            if (!meal.saved) {
                actionButton = `<button class="save-btn" data-id="${meal.id}">Save</button>`;
            } else {
                actionButton = `<span class="saved-status">Saved</span>`;
            }

            const dietBadge = meal.source === 'diet' ? `<span style="margin-left:8px; padding:2px 8px; border-radius:999px; background:#ecfdf5; color:#065f46; border:1px solid #d1fae5; font-size:12px; font-weight:700;">Diet</span>` : '';

            listItem.innerHTML = `
                <div class="meal-info">
                    <span class="food-name">${meal.foodName}${dietBadge}</span>
                    <span class="expiry-info">${status.text}</span>
                </div>
                <div class="status-and-action">
                    <span class="status-signal ${status.className}"></span>
                    ${actionButton}
                    <button class="delete-btn" data-id="${meal.id}">&times;</button>
                </div>
            `;
            ul.appendChild(listItem);
        });
    }

    function displayMeals() {
        // Check for loggedInUser here or ensure navigation.js handles redirect before this script runs
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser) {
            // This case should ideally be handled by navigation.js earlier, but as a fallback:
            window.location.href = 'index.html';
            return;
        }

        purgeOldMeals();
        applyExpiryPenalties();
        const rawMeals = JSON.parse(localStorage.getItem("meals")) || [];
        const meals = normalizeMeals(rawMeals);
        localStorage.setItem("meals", JSON.stringify(meals));

        if (meals.length === 0) {
            emptyMessage.style.display = 'block';
        } else {
            emptyMessage.style.display = 'none';
            const dietItems = meals.filter(m => m.source === 'diet');
            const userItems = meals.filter(m => m.source !== 'diet');
            renderInto(mealListDiet, dietItems);
            renderInto(mealListUser, userItems);
        }
    }
    
    document.querySelector('.list-split').addEventListener('click', function(e) {
        if (e.target) {
            if (e.target.classList.contains('delete-btn')) {
                const mealId = parseFloat(e.target.getAttribute('data-id')); // Changed parseInt to parseFloat
                console.log('Attempting to delete meal with ID:', mealId); // Added for debugging
                if (confirm("Are you sure you want to delete this meal?")) {
                    let meals = JSON.parse(localStorage.getItem("meals")) || [];
                    meals = meals.filter(meal => meal.id !== mealId);
                    localStorage.setItem("meals", JSON.stringify(meals));
                    displayMeals();
                }
            } else if (e.target.classList.contains('save-btn')) {
                const mealId = parseInt(e.target.getAttribute('data-id'), 10);
                let meals = JSON.parse(localStorage.getItem("meals")) || [];
                let userPoints = JSON.parse(localStorage.getItem("userPoints")) || {};
                
                const currentUser = JSON.parse(localStorage.getItem('loggedInUser'));
                if (!currentUser) {
                    alert("You must be logged in to save meals.");
                    return;
                }
                const currentUserEmail = currentUser.email;

                const mealIndex = meals.findIndex(meal => meal.id === mealId);

                if (mealIndex !== -1 && !meals[mealIndex].saved) {
                    // Generate random points between 3 and 20
                    const pointsEarned = Math.floor(Math.random() * 18) + 3;

                    // Update user's points
                    if (!userPoints[currentUserEmail]) {
                        userPoints[currentUserEmail] = { total: 0, history: [] };
                    }
                    userPoints[currentUserEmail].total += pointsEarned;
                    userPoints[currentUserEmail].history.push({
                        points: pointsEarned,
                        timestamp: new Date().toISOString()
                    });
                    localStorage.setItem("userPoints", JSON.stringify(userPoints));

                    // Mark meal as saved
                    meals[mealIndex].saved = true;
                    localStorage.setItem("meals", JSON.stringify(meals));

                    // Redirect to earn-points page with points earned
                    window.location.href = `ep.html?points=${pointsEarned}`;
                }
            }
        }
    });

    displayMeals();
});