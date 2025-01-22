// // Import the functions you need from the SDKs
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

// // Handle Sign-Up
// const signUpButton = document.getElementById('submitSignUp');
// signUpButton.addEventListener('click', async (event) => {
//     event.preventDefault();

//     const email = document.getElementById('rEmail').value;
//     const password = document.getElementById('rPassword').value;
//     const firstName = document.getElementById('fName').value;
//     const lastName = document.getElementById('lName').value;

//     const auth = getAuth();
//     const db = getFirestore();

//     try {
//         // Create a new user
//         const userCredential = await createUserWithEmailAndPassword(auth, email, password);
//         const user = userCredential.user;

//         // Add user data to Firestore
//         const userData = {
//             email: email,
//             firstName: firstName,
//             lastName: lastName
//         };
//         const docRef = doc(db, "users", user.uid);
//         await setDoc(docRef, userData);

//         // Send email verification
//         await sendEmailVerification(user);
//         showMessage('Verification email sent. Please check your inbox.', 'signUpMessage');

//         // Redirect to the login page
//         window.location.href = 'index.html';
//     } catch (error) {
//         console.error("Error signing up:", error);
//         if (error.code === 'auth/email-already-in-use') {
//             showMessage('Email address already exists!', 'signUpMessage');
//         } else {
//             showMessage('Unable to create account.', 'signUpMessage');
//         }
//     }
// });

// // Handle Sign-In
// const signInButton = document.getElementById('submitSignIn');
// signInButton.addEventListener('click', async (event) => {
//     event.preventDefault();

//     const email = document.getElementById('email').value;
//     const password = document.getElementById('password').value;
//     const auth = getAuth();

//     try {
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
//             showMessage('Incorrect email or password.', 'signInMessage');
//         } else {
//             showMessage('Unable to log in. Please try again.', 'signInMessage');
//         }
//     }
// });

// Import the functions you need from the SDKs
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
    doc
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

// Handle Sign-Up
const signUpButton = document.getElementById('submitSignUp');
signUpButton.addEventListener('click', async (event) =>
{
    event.preventDefault();

    const email = document.getElementById('rEmail').value;
    const password = document.getElementById('rPassword').value;
    const firstName = document.getElementById('fName').value;
    const lastName = document.getElementById('lName').value;
    const auth = getAuth();
    const db = getFirestore();

    try
    {
        // Create a new user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Add user data to Firestore
        const userData = 
        {
            email: email,
            firstName: firstName,
            lastName: lastName
        };
        const docRef = doc(db, "users", user.uid);
        await setDoc(docRef, userData);

        // Send email verification
        await sendEmailVerification(user);
        showMessage('Verification email sent. Please check your inbox.', 'signUpMessage');

        // Redirect to the login page
        window.location.href = 'index.html';
    }
    catch (error)
    {
        console.error("Error signing up:", error);
        if (error.code === 'auth/email-already-in-use')
        {
            showMessage('Email address already exists!', 'signUpMessage');
        }
        else
        {
            showMessage('Unable to create account.', 'signUpMessage');
        }
    }
});

// Handle Sign-In
const signInButton = document.getElementById('submitSignIn');
signInButton.addEventListener('click', async (event) =>
{
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const auth = getAuth();

    try
    {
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
            showMessage('Incorrect email or password.', 'signInMessage');
        }
        else
        {
            showMessage('Unable to log in. Please try again.', 'signInMessage');
        }
    }
});
