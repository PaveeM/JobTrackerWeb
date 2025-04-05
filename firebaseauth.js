// import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
// import {
//     getAuth,
//     createUserWithEmailAndPassword,
//     signInWithEmailAndPassword,
//     sendEmailVerification
// } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
// import {
//     getFirestore,
//     setDoc,
//     doc
// } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

// // Firebase configuration
// const firebaseConfig = 
// {
//     apiKey: "AIzaSyA4UzJeaX29SitWY6W7wsCMNj0dEQrvuyU",
//     authDomain: "job-tracker-25026.firebaseapp.com",
//     projectId: "job-tracker-25026",
//     storageBucket: "job-tracker-25026.firebasestorage.app",
//     messagingSenderId: "876408163564",
//     appId: "1:876408163564:web:ed051e8e49bbc5880e69c9"
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);
// const auth = getAuth();
// const db = getFirestore();

// // Define Regex rules
// const nameRegex = /^[A-Za-z]{2,}$/;  
// const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

// // Function to validate input using Regex
// function validateInput(input, regex, errorMessage, errorDivId)
// {
//     const errorDiv = document.getElementById(errorDivId);
//     if (!regex.test(input))
//     {
//         errorDiv.style.display = "block";
//         errorDiv.innerText = errorMessage;
//         return false;
//     }
//     errorDiv.style.display = "none";
//     return true;
// }

// // Live validation as user types
// document.getElementById('fName').addEventListener('input', function() 
// {
//     validateInput(this.value.trim(), nameRegex, "First name must contain only letters (min 2 characters)", "fNameError");
// });

// document.getElementById('lName').addEventListener('input', function() 
// {
//     validateInput(this.value.trim(), nameRegex, "Last name must contain only letters (min 2 characters)", "lNameError");
// });

// document.getElementById('rEmail').addEventListener('input', function() 
// {
//     validateInput(this.value.trim(), emailRegex, "Invalid email format", "rEmailError");
// });

// // Handle Sign-Up
// document.getElementById('submitSignUp').addEventListener('click', async (event) =>
// {
//     event.preventDefault();

//     // Get input values
//     const firstName = document.getElementById('fName').value.trim();
//     const lastName = document.getElementById('lName').value.trim();
//     const email = document.getElementById('rEmail').value.trim();
//     const password = document.getElementById('rPassword').value.trim();

//     let isValid = true;
//     isValid &= validateInput(firstName, nameRegex, "First name must contain only letters (min 2 characters)", "fNameError");
//     isValid &= validateInput(lastName, nameRegex, "Last name must contain only letters (min 2 characters)", "lNameError");
//     isValid &= validateInput(email, emailRegex, "Invalid email format", "rEmailError");

//     // If validation fails, stop the process
//     if (!isValid) return;

//     try
//     {
//         // Create a new user
//         const userCredential = await createUserWithEmailAndPassword(auth, email, password);
//         const user = userCredential.user;

//         // Add user data to Firestore
//         await setDoc(doc(db, "users", user.uid), 
//         {
//             email: email,
//             firstName: firstName,
//             lastName: lastName
//         });

//         // Send email verification
//         await sendEmailVerification(user);
//         showMessage('Verification email sent. Please check your inbox.', 'signUpMessage');

//         // Redirect to the login page after delay
//         setTimeout(() =>
//         {
//             window.location.href = 'index.html';
//         }, 2000);
//     }
//     catch (error)
//     {
//         console.error("Error signing up:", error);
//         showMessage('Unable to create account.', 'signUpMessage');
//     }
// });

// // Utility function to show messages
// function showMessage(message, divId)
// {
//     const messageDiv = document.getElementById(divId);
//     messageDiv.style.display = "block";
//     messageDiv.innerHTML = message;
//     messageDiv.style.opacity = 1;
//     setTimeout(() =>
//     {
//         messageDiv.style.opacity = 0;
//     }, 5000);
// }

// // Handle Sign-In
// const signInButton = document.getElementById('submitSignIn');
// signInButton.addEventListener('click', async (event) =>
// {
//     event.preventDefault();

//     const email = document.getElementById('email').value;
//     const password = document.getElementById('password').value;
//     const auth = getAuth();

//     try
//     {
//         // Sign in the user
//         const userCredential = await signInWithEmailAndPassword(auth, email, password);
//         const user = userCredential.user;

//         // Check if the email is verified
//         if (!user.emailVerified)
//         {
//             showMessage('Please verify your email before logging in.', 'signInMessage');
//             return;
//         }

//         // Proceed to the homepage
//         localStorage.setItem('loggedInUserId', user.uid);
//         window.location.href = 'homepage.html';
//     }
//     catch (error)
//     {
//         console.error("Error signing in:", error);
//         if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found')
//         {
//             showMessage('Incorrect email or password.', 'signInMessage');
//         }
//         else
//         {
//             showMessage('Unable to log in. Please try again.', 'signInMessage');
//         }
//     }
// });

// // Handle form toggling
// const signUpButton = document.getElementById('signUpButton');
// const signInToggleButton = document.getElementById('signInButton');
// const signInForm = document.getElementById('signIn');
// const signUpForm = document.getElementById('signup');

// signUpButton.addEventListener('click', function() 
// {
//     signInForm.style.display = "none";
//     signUpForm.style.display = "block";
// });

// signInToggleButton.addEventListener('click', function() 
// {
//     signInForm.style.display = "block";
//     signUpForm.style.display = "none";
// });

// import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
// import {
//     getAuth,
//     createUserWithEmailAndPassword,
//     signInWithEmailAndPassword,
//     sendEmailVerification
// } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
// import {
//     getFirestore,
//     setDoc,
//     doc,
//     getDocs,
//     query,
//     where,
//     collection
// } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

// // Firebase configuration
// const firebaseConfig = {
//     apiKey: "AIzaSyA4UzJeaX29SitWY6W7wsCMNj0dEQrvuyU",
//     authDomain: "job-tracker-25026.firebaseapp.com",
//     projectId: "job-tracker-25026",
//     storageBucket: "job-tracker-25026.firebasestorage.app",
//     messagingSenderId: "876408163564",
//     appId: "1:876408163564:web:ed051e8e49bbc5880e69c9"
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);
// const auth = getAuth();
// const db = getFirestore();

// // Define Regex rules
// const nameRegex = /^[A-Za-z]{2,}$/;
// const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// const usernameRegex = /^[A-Za-z0-9_]{3,}$/; 

// // Function to validate input using Regex
// function validateInput(input, regex, errorMessage, errorDivId) {
//     const errorDiv = document.getElementById(errorDivId);
//     if (!regex.test(input)) {
//         errorDiv.style.display = "block";
//         errorDiv.innerText = errorMessage;
//         return false;
//     }
//     errorDiv.style.display = "none";
//     return true;
// }

// // Live validation as user types
// document.getElementById('fName').addEventListener('input', function () {
//     validateInput(this.value.trim(), nameRegex, "First name must contain only letters (min 2 characters)", "fNameError");
// });

// document.getElementById('lName').addEventListener('input', function () {
//     validateInput(this.value.trim(), nameRegex, "Last name must contain only letters (min 2 characters)", "lNameError");
// });

// document.getElementById('rEmail').addEventListener('input', function () {
//     validateInput(this.value.trim(), emailRegex, "Invalid email format", "rEmailError");
// });

// document.getElementById('username').addEventListener('input', function () {
//     validateInput(this.value.trim(), usernameRegex, "Username must be alphanumeric (min 3 characters)", "usernameError");
// });

// // Handle Sign-Up
// document.getElementById('submitSignUp').addEventListener('click', async (event) => {
//     event.preventDefault();

//     // Get input values
//     const firstName = document.getElementById('fName').value.trim();
//     const lastName = document.getElementById('lName').value.trim();
//     const email = document.getElementById('rEmail').value.trim();
//     const username = document.getElementById('username').value.trim();
//     const password = document.getElementById('rPassword').value.trim();

//     let isValid = true;
//     isValid &= validateInput(firstName, nameRegex, "First name must contain only letters (min 2 characters)", "fNameError");
//     isValid &= validateInput(lastName, nameRegex, "Last name must contain only letters (min 2 characters)", "lNameError");
//     isValid &= validateInput(email, emailRegex, "Invalid email format", "rEmailError");
//     isValid &= validateInput(username, usernameRegex, "Username must be alphanumeric (min 3 characters)", "usernameError");

//     // If validation fails, stop the process
//     if (!isValid) return;

//     try {
//         // Check if username is already taken
//         const usernameQuery = query(collection(db, "users"), where("username", "==", username));
//         const usernameSnapshot = await getDocs(usernameQuery);
//         if (!usernameSnapshot.empty) {
//             showMessage('Username is already taken.', 'signUpMessage');
//             return;
//         }

//         // Create a new user
//         const userCredential = await createUserWithEmailAndPassword(auth, email, password);
//         const user = userCredential.user;

//         // Add user data to Firestore
//         await setDoc(doc(db, "users", user.uid), {
//             email: email,
//             firstName: firstName,
//             lastName: lastName,
//             username: username
//         });

//         // Send email verification
//         await sendEmailVerification(user);
//         showMessage('Verification email sent. Please check your inbox.', 'signUpMessage');

//         // Redirect to the login page after delay
//         setTimeout(() => {
//             window.location.href = 'index.html';
//         }, 2000);
//     } catch (error) {
//         console.error("Error signing up:", error);
//         showMessage('Unable to create account.', 'signUpMessage');
//     }
// });

// // Handle Sign-In
// const signInButton = document.getElementById('submitSignIn');
// signInButton.addEventListener('click', async (event) => {
//     event.preventDefault();

//     const usernameOrEmail = document.getElementById('usernameOrEmail').value.trim();
//     const password = document.getElementById('password').value.trim();

//     try {
//         let email = usernameOrEmail;

//         // Check if the input is a username
//         if (!emailRegex.test(usernameOrEmail)) {
//             const usernameQuery = query(collection(db, "users"), where("username", "==", usernameOrEmail));
//             const usernameSnapshot = await getDocs(usernameQuery);
//             if (usernameSnapshot.empty) {
//                 showMessage('Username or email not found.', 'signInMessage');
//                 return;
//             }
//             email = usernameSnapshot.docs[0].data().email; // Get the email associated with the username
//         }

//         // Sign in the user
//         const userCredential = await signInWithEmailAndPassword(auth, email, password);
//         const user = userCredential.user;

//         // Check if the email is verified
//         if (!user.emailVerified) {
//             showMessage('Please verify your email before logging in.', 'signInMessage');
//             return;
//         }

//         // Proceed to the homepage
//         localStorage.setItem('loggedInUserId', user.uid);
//         window.location.href = 'homepage.html';
//     } catch (error) {
//         console.error("Error signing in:", error);
//         if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
//             showMessage('Incorrect username/email or password.', 'signInMessage');
//         } else {
//             showMessage('Unable to log in. Please try again.', 'signInMessage');
//         }
//     }
// });

// // Utility function to show messages
// function showMessage(message, divId) {
//     const messageDiv = document.getElementById(divId);
//     messageDiv.style.display = "block";
//     messageDiv.innerHTML = message;
//     messageDiv.style.opacity = 1;
//     setTimeout(() => {
//         messageDiv.style.opacity = 0;
//     }, 5000);
// }

// // Handle form toggling
// const signUpButton = document.getElementById('signUpButton');
// const signInToggleButton = document.getElementById('signInButton');
// const signInForm = document.getElementById('signIn');
// const signUpForm = document.getElementById('signup');

// signUpButton.addEventListener('click', function () {
//     signInForm.style.display = "none";
//     signUpForm.style.display = "block";
// });

// signInToggleButton.addEventListener('click', function () {
//     signInForm.style.display = "block";
//     signUpForm.style.display = "none";
// });


import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
import {
    getFirestore,
    setDoc,
    doc,
    getDocs,
    query,
    where,
    collection
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = 
{
    apiKey: "AIzaSyA4UzJeaX29SitWY6W7wsCMNj0dEQrvuyU",
    authDomain: "job-tracker-25026.firebaseapp.com",
    projectId: "job-tracker-25026",
    storageBucket: "job-tracker-25026.firebasestorage.app",
    messagingSenderId: "876408163564",
    appId: "1:876408163564:web:ed051e8e49bbc5880e69c9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getFirestore();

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

    // Get input values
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

    // If validation fails, stop the process
    if (!isValid)
    {
        return;
    }

    try
    {
        // Check if username is already taken
        const usernameQuery = query(collection(db, "users"), where("username", "==", username));
        const usernameSnapshot = await getDocs(usernameQuery);
        if (!usernameSnapshot.empty)
        {
            showMessage('Username is already taken.', 'signUpMessage');
            return;
        }

        // Create a new user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Add user data to Firestore
        await setDoc(doc(db, "users", user.uid), 
        {
            email: email,
            firstName: firstName,
            lastName: lastName,
            username: username
        });

        // Send email verification
        await sendEmailVerification(user);
        showMessage('Verification email sent. Please check your inbox.', 'signUpMessage');

        // Redirect to the login page after delay
        setTimeout(() =>
        {
            window.location.href = 'index.html';
        }, 2000);
    }
    catch (error)
    {
        console.error("Error signing up:", error);
        showMessage('Unable to create account.', 'signUpMessage');
    }
});

// Handle Sign-In
const signInButton = document.getElementById('submitSignIn');
signInButton.addEventListener('click', async (event) =>
{
    event.preventDefault();

    const usernameOrEmail = document.getElementById('usernameOrEmail').value.trim();
    const password = document.getElementById('password').value.trim();

    try
    {
        let email = usernameOrEmail;

        // Check if the input is a username
        if (!emailRegex.test(usernameOrEmail))
        {
            const usernameQuery = query(collection(db, "users"), where("username", "==", usernameOrEmail));
            const usernameSnapshot = await getDocs(usernameQuery);
            if (usernameSnapshot.empty)
            {
                showMessage('Username or email not found.', 'signInMessage');
                return;
            }
            email = usernameSnapshot.docs[0].data().email; // Get the email associated with the username
        }

        // Sign in the user
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Check if the email is verified
        if (!user.emailVerified)
        {
            showMessage('Please verify your email before logging in.', 'signInMessage');
            return;
        }

        // Proceed to the homepage
        localStorage.setItem('loggedInUserId', user.uid);
        window.location.href = 'homepage.html';
    }
    catch (error)
    {
        console.error("Error signing in:", error);
        if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found')
        {
            showMessage('Incorrect username/email or password.', 'signInMessage');
        }
        else
        {
            showMessage('Unable to log in. Please try again.', 'signInMessage');
        }
    }
});

// Utility function to show messages
function showMessage(message, divId)
{
    const messageDiv = document.getElementById(divId);
    messageDiv.style.display = "block";
    messageDiv.innerHTML = message;
    messageDiv.style.opacity = 1;
    setTimeout(() =>
    {
        messageDiv.style.opacity = 0;
    }, 5000);
}

// Handle form toggling
const signUpButton = document.getElementById('signUpButton');
const signInToggleButton = document.getElementById('signInButton');
const signInForm = document.getElementById('signIn');
const signUpForm = document.getElementById('signup');

signUpButton.addEventListener('click', function () 
{
    signInForm.style.display = "none";
    signUpForm.style.display = "block";
});

signInToggleButton.addEventListener('click', function () 
{
    signInForm.style.display = "block";
    signUpForm.style.display = "none";
});



