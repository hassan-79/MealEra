document.addEventListener('DOMContentLoaded', async () => {
    // --- Meal Form Logic ---
    const mealForm = document.getElementById("mealForm");
    const foodNameInput = document.querySelector('input[placeholder="Food Name"]');
    const expiryDateInput = document.getElementById("expiryDate");
    const notMentionedCheckbox = document.getElementById("notMentioned");
    const suggestionsContainer = document.getElementById("suggestions-container");

    let foodExpiryData = [];

    try {
        const response = await fetch('1000-food-expiry.json');
        foodExpiryData = await response.json();
    } catch (error) {
        console.error('Error fetching food expiry data:', error);
    }

    // Event Listener for Food Name Input
    foodNameInput.addEventListener('input', () => {
        const inputText = foodNameInput.value.trim().toLowerCase();
        suggestionsContainer.innerHTML = '';

        if (inputText.length === 0) {
            suggestionsContainer.style.display = 'none';
            return;
        }

        const suggestions = foodExpiryData.filter(item => item.name.toLowerCase().includes(inputText)).slice(0, 5);

        if (suggestions.length > 0) {
            suggestions.forEach(item => {
                const suggestionDiv = document.createElement('div');
                suggestionDiv.textContent = item.name;
                suggestionDiv.classList.add('suggestion-item');
                suggestionDiv.addEventListener('click', () => handleSuggestionClick(item));
                suggestionsContainer.appendChild(suggestionDiv);
            });
            suggestionsContainer.style.display = 'block';
        } else {
            suggestionsContainer.style.display = 'none';
        }

        const foodName = foodNameInput.value.trim();
        const foodItem = foodExpiryData.find(item => item.name.toLowerCase() === foodName.toLowerCase());

        if (foodItem && !notMentionedCheckbox.checked) {
            const expiryDays = foodItem.shelf_life_days;
            const today = new Date();
            const expiryDate = new Date();
            expiryDate.setDate(today.getDate() + expiryDays);
            
            const year = expiryDate.getFullYear();
            const month = String(expiryDate.getMonth() + 1).padStart(2, '0');
            const day = String(expiryDate.getDate()).padStart(2, '0');
            
            expiryDateInput.value = `${year}-${month}-${day}`;
        }
    });

    // Handler for Suggestion Click
    function handleSuggestionClick(item) {
        foodNameInput.value = item.name;
        suggestionsContainer.innerHTML = '';
        suggestionsContainer.style.display = 'none';
        foodNameInput.dispatchEvent(new Event('input'));
    }

    // Handler for "Not Mentioned" Checkbox
    notMentionedCheckbox.addEventListener('change', () => {
        if(notMentionedCheckbox.checked){
            expiryDateInput.value = '';
            expiryDateInput.disabled = true;
        } else {
            expiryDateInput.disabled = false;
            foodNameInput.dispatchEvent(new Event('input'));
        }
    });

    // Handler for Form Submission
    mealForm.addEventListener("submit", function(e) {
        e.preventDefault();
        
        let foodName = foodNameInput.value.trim();
        let expiryDate = expiryDateInput.value;
        
        if (notMentionedCheckbox.checked) {
            const foodItem = foodExpiryData.find(item => item.name.toLowerCase() === foodName.toLowerCase());
            if (foodItem) {
                const expiryDays = foodItem.shelf_life_days;
                const today = new Date();
                const calculatedExpiryDate = new Date();
                calculatedExpiryDate.setDate(today.getDate() + expiryDays);
                
                const year = calculatedExpiryDate.getFullYear();
                const month = String(calculatedExpiryDate.getMonth() + 1).padStart(2, '0');
                const day = String(calculatedExpiryDate.getDate()).padStart(2, '0');
                
                expiryDate = `${year}-${month}-${day}`;
            } else {
                expiryDate = "Not Mentioned";
            }
        }

        if (!foodName) {
            alert("Please enter a food name.");
            return;
        }

        if (!expiryDate && !notMentionedCheckbox.checked) {
            alert("Please enter an expiry date or check 'Expiry Not Mentioned'.");
            return;
        }

        let meals = JSON.parse(localStorage.getItem("meals")) || [];
        
        meals.push({ id: Date.now(), foodName, expiryDate, saved: false });
        
        localStorage.setItem("meals", JSON.stringify(meals));
        
        alert("Meal added successfully!");
        this.reset();
        suggestionsContainer.innerHTML = '';
        suggestionsContainer.style.display = 'none';
        expiryDateInput.disabled = false;
    });

    // --- Quick Groceries Add Logic ---
    const addGroceriesBtn = document.getElementById("addGroceriesBtn");
    if (addGroceriesBtn) {
        addGroceriesBtn.addEventListener('click', () => {
            const checkboxes = document.querySelectorAll('.grocery-grid input[type="checkbox"]');
            const mealsToAdd = [];

            checkboxes.forEach(checkbox => {
                if (checkbox.checked) {
                    const foodName = checkbox.parentNode.textContent.trim();
                    mealsToAdd.push({
                        id: Date.now() + Math.random(), // Unique ID
                        foodName: foodName,
                        expiryDate: "Not Mentioned", // Default for quick add
                        saved: false
                    });
                    checkbox.checked = false; // Clear the checkbox after adding
                }
            });

            if (mealsToAdd.length > 0) {
                let meals = JSON.parse(localStorage.getItem("meals")) || [];
                meals = [...meals, ...mealsToAdd];
                localStorage.setItem("meals", JSON.stringify(meals));
                alert(`${mealsToAdd.length} item(s) added to your meal list!`);
            } else {
                alert("No items selected to add.");
            }
        });
    }
});