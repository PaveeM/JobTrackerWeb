const API_URL = window.location.origin + '/api';

// Define Regex rules
const nameRegex = /^[A-Za-z]{2,}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[A-Za-z0-9_]{3,}$/;

// Function to validate input using Regex
function validateInput(input, regex, errorMessage, errorDivId)
{
    const errorDiv = document.getElementById(errorDivId);
    if (!regex.test(input))
    {
        errorDiv.style.display = "block";
        errorDiv.innerText = errorMessage;
        return false;
    }
    errorDiv.style.display = "none";
    return true;
}

// Live validation as user types
document.getElementById('fName').addEventListener('input', function () 
{
    validateInput(this.value.trim(), nameRegex, "First name must contain only letters (min 2 characters)", "fNameError");
});

document.getElementById('lName').addEventListener('input', function () 
{
    validateInput(this.value.trim(), nameRegex, "Last name must contain only letters (min 2 characters)", "lNameError");
});

document.getElementById('rEmail').addEventListener('input', function () 
{
    validateInput(this.value.trim(), emailRegex, "Invalid email format", "rEmailError");
});

document.getElementById('username').addEventListener('input', function () 
{
    validateInput(this.value.trim(), usernameRegex, "Username must be alphanumeric (min 3 characters)", "usernameError");
});

// Handle Sign-Up
document.getElementById('submitSignUp').addEventListener('click', async (event) =>
{
    event.preventDefault();

    const firstName = document.getElementById('fName').value.trim();
    const lastName = document.getElementById('lName').value.trim();
    const email = document.getElementById('rEmail').value.trim();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('rPassword').value.trim();

    let isValid = true;
    isValid &= validateInput(firstName, nameRegex, "First name must contain only letters (min 2 characters)", "fNameError");
    isValid &= validateInput(lastName, nameRegex, "Last name must contain only letters (min 2 characters)", "lNameError");
    isValid &= validateInput(email, emailRegex, "Invalid email format", "rEmailError");
    isValid &= validateInput(username, usernameRegex, "Username must be alphanumeric (min 3 characters)", "usernameError");

    if (!isValid)
    {
        return;
    }

    try
    {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firstName, lastName, email, username, password })
        });

        const data = await res.json();

        if (!res.ok)
        {
            showMessage(data.error, 'signUpMessage', 'error');
            return;
        }

        showMessage('Registration successful! Please check your email to verify your account.', 'signUpMessage', 'success');

        setTimeout(() =>
        {
            document.getElementById('signup').style.display = "none";
            document.getElementById('signIn').style.display = "block";
        }, 2000);
    }
    catch (error)
    {
        console.error("Error signing up:", error);
        showMessage('Unable to create account.', 'signUpMessage');
    }
});

// Handle Sign-In
document.getElementById('submitSignIn').addEventListener('click', async (event) =>
{
    event.preventDefault();

    const usernameOrEmail = document.getElementById('usernameOrEmail').value.trim();
    const password = document.getElementById('password').value.trim();

    try
    {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: usernameOrEmail, password })
        });

        const data = await res.json();

        if (!res.ok)
        {
            showMessage(data.error, 'signInMessage');
            return;
        }

        // Save token and user data
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        window.location.href = 'homepage.html';
    }
    catch (error)
    {
        console.error("Error signing in:", error);
        showMessage('Unable to log in. Please try again.', 'signInMessage');
    }
});

// Utility function to show messages
function showMessage(message, divId, type = 'error')
{
    const messageDiv = document.getElementById(divId);
    messageDiv.style.display = "block";
    messageDiv.textContent = message;
    messageDiv.className = `messageDiv ${type}`;
    messageDiv.style.opacity = 1;
    setTimeout(() =>
    {
        messageDiv.style.opacity = 0;
    }, 5000);
}

// Handle form toggling
document.getElementById('signUpButton').addEventListener('click', function ()
{
    document.getElementById('signIn').style.display = "none";
    document.getElementById('signup').style.display = "block";
});

document.getElementById('signInButton').addEventListener('click', function ()
{
    document.getElementById('signIn').style.display = "block";
    document.getElementById('signup').style.display = "none";
});

document.getElementById('recoverPasswordLink').addEventListener('click', function (e)
{
    e.preventDefault();
    document.getElementById('signIn').style.display = "none";
    document.getElementById('forgotPassword').style.display = "block";
});

document.getElementById('backToSignIn').addEventListener('click', function ()
{
    document.getElementById('forgotPassword').style.display = "none";
    document.getElementById('signIn').style.display = "block";
});

// Handle Forgot Password
document.getElementById('submitForgot').addEventListener('click', async (event) =>
{
    event.preventDefault();
    const email = document.getElementById('forgotEmail').value.trim();
    if (!email) return;

    try
    {
        const res = await fetch(`${API_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });

        const data = await res.json();
        showMessage(data.message || data.error, 'forgotMessage', res.ok ? 'success' : 'error');
    }
    catch (error)
    {
        console.error('Forgot password error:', error);
        showMessage('Something went wrong. Please try again.', 'forgotMessage');
    }
});