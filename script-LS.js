const signUpButton = document.getElementById('signUp');
const signInButton = document.getElementById('signIn');
const container = document.getElementById('container');

// ===== DESKTOP LOGIC =====
function desktopSwitchToSignup() {
    container.classList.add("right-panel-active");
}

function desktopSwitchToSignin() {
    container.classList.remove("right-panel-active");
}

// ===== MOBILE SWITCHING FUNCTIONS =====
function showSignup() {
    document.getElementById("signinForm").classList.remove("active");
    document.getElementById("signupForm").classList.add("active");
}

function showSignin() {
    document.getElementById("signupForm").classList.remove("active");
    document.getElementById("signinForm").classList.add("active");
}

// ===== COMMON HANDLERS FOR BUTTONS AND LINKS =====
function handleSignupClick() {
    if (window.innerWidth <= 768) {
        showSignup();
    } else {
        desktopSwitchToSignup();
    }
}

function handleSigninClick() {
    if (window.innerWidth <= 768) {
        showSignin();
    } else {
        desktopSwitchToSignin();
    }
}

// Attach listeners to buttons and links
signUpButton.addEventListener('click', handleSignupClick);
signInButton.addEventListener('click', handleSigninClick);

// Handle mobile-only links
const mobileSignupLink = document.querySelector('.mobile-only a[onclick="showSignup()"]');
const mobileSigninLink = document.querySelector('.mobile-only a[onclick="showSignin()"]');

if (mobileSignupLink) {
    mobileSignupLink.onclick = showSignup;
}

if (mobileSigninLink) {
    mobileSigninLink.onclick = showSignin;
}


// ===== WINDOW RESIZE AND LOAD LOGIC =====
// ===== WINDOW LOAD LOGIC (Resize listener removed to fix mobile keyboard issue) =====
function handleFormDisplay() {
    const signupForm = document.getElementById("signupForm");
    const signinForm = document.getElementById("signinForm");
    
    // This logic ensures the Sign In form is shown by default on mobile load
    // and both are available for desktop load
    if(window.innerWidth <= 768) {
        signinForm.classList.add("active");
        signupForm.classList.remove("active");
    } else {
        signinForm.classList.add("active");
        signupForm.classList.add("active");
    }
}

window.addEventListener("load", handleFormDisplay);
// window.addEventListener("resize", handleFormDisplay); // <--- This line is now commented out or removed


// ===== SIGN UP =====
function signUp() {
    const nameInput = document.getElementById("uName");
    const emailInput = document.getElementById("uEmail");
    const passwordInput = document.getElementById("uPass");
    const errorMessage = document.getElementById("signup-error");

    errorMessage.textContent = "";
    errorMessage.style.display = "none";
    errorMessage.style.color = "red";

    if(!nameInput.value || !emailInput.value || !passwordInput.value) {
        errorMessage.textContent = "Please fill all fields!";
        errorMessage.style.display = "block";
        return;
    }

    let users = JSON.parse(localStorage.getItem("users") || "[]");

    if(users.some(user => user.email === emailInput.value)) {
        errorMessage.textContent = "Email already registered!";
        errorMessage.style.display = "block";
        return;
    }

    users.push({name: nameInput.value, email: emailInput.value, password: passwordInput.value});
    localStorage.setItem("users", JSON.stringify(users));
    
    errorMessage.textContent = "Sign Up successful! You can now login.";
    errorMessage.style.color = "green"; 
    errorMessage.style.display = "block";
    
    setTimeout(() => {
        nameInput.value = "";
        emailInput.value = "";
        passwordInput.value = "";
        errorMessage.style.display = "none";
        
        // Use the appropriate function to switch forms
        if (window.innerWidth <= 768) {
            showSignin();
        } else {
            desktopSwitchToSignin();
        }
    }, 3000); 
}

// ===== LOGIN =====
// ===== LOGIN =====
function login() {
    const emailInput = document.getElementById("lEmail");
    const passwordInput = document.getElementById("lPass");
    const errorMessage = document.getElementById("signin-error");

    errorMessage.textContent = "";
    errorMessage.style.display = "none";
    errorMessage.style.color = "red";
    
    if(!emailInput.value || !passwordInput.value) {
        errorMessage.textContent = "Please fill all fields!";
        errorMessage.style.display = "block";
        return;
    }

    let users = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find(user => user.email === emailInput.value && user.password === passwordInput.value);

    if (user) {
        errorMessage.textContent = "Login Successful!";
        errorMessage.style.color = "green";
        errorMessage.style.display = "block";
        
        // FIX YAHAN HAI: Logged-in user ko localStorage mein save karein
        localStorage.setItem("loggedInUser", JSON.stringify(user));

        setTimeout(() => {
            window.location.href = "home.html";
        }, 1000);
    } else {
        errorMessage.textContent = "Invalid email or password!";
        errorMessage.style.display = "block";
    }
}

