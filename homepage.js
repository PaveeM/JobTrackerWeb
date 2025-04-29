import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut, createUserWithEmailAndPassword, sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, onSnapshot, deleteDoc, doc, updateDoc, setDoc, getDocs, where } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyA4UzJeaX29SitWY6W7wsCMNj0dEQrvuyU",
    authDomain: "job-tracker-25026.firebaseapp.com",
    projectId: "job-tracker-25026",
    storageBucket: "job-tracker-25026.firebasestorage.app",
    messagingSenderId: "876408163564",
    appId: "1:876408163564:web:ed051e8e49bbc5880e69c9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getFirestore();

const jobForm = document.getElementById('jobForm');
const jobTableBody = document.getElementById('jobTableBody');
const logoutButton = document.getElementById('logoutButton');

onAuthStateChanged(auth, (user) =>
{
    if (user)
    {
        const userId = user.uid;

        // Fetch and display existing job applications in real-time
        const jobQuery = query(collection(db, `users/${userId}/jobs`));
        onSnapshot(jobQuery, (snapshot) =>
        {
            jobTableBody.innerHTML = ""; 
            snapshot.forEach((doc) =>
            {
                const job = doc.data();

                const formatTimestamp = (timestamp) =>
                {
                    if (!timestamp) return "";
                    const date = new Date(timestamp);
                    return date.toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                    });
                };

                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${job.companyName}</td>
                    <td>${job.position}</td>
                    <td>
                        <input type="checkbox" class="status-checkbox" data-id="${doc.id}" data-status="Apply" ${job.status.Apply.checked ? 'checked' : ''}>
                        <small>${formatTimestamp(job.status.Apply.timestamp)}</small>
                    </td>
                    <td>
                        <input type="checkbox" class="status-checkbox" data-id="${doc.id}" data-status="Interview" ${job.status.Interview.checked ? 'checked' : ''}>
                        <small>${formatTimestamp(job.status.Interview.timestamp)}</small>
                    </td>
                    <td>
                        <input type="checkbox" class="status-checkbox" data-id="${doc.id}" data-status="Rejected" ${job.status.Rejected.checked ? 'checked' : ''}>
                        <small>${formatTimestamp(job.status.Rejected.timestamp)}</small>
                    </td>
                    <td>
                        <input type="checkbox" class="status-checkbox" data-id="${doc.id}" data-status="Hired" ${job.status.Hired.checked ? 'checked' : ''}>
                        <small>${formatTimestamp(job.status.Hired.timestamp)}</small>
                    </td>
                    <td><button class="delete-btn" data-id="${doc.id}">Delete</button></td>
                `;
                jobTableBody.appendChild(row);
            });

            // Attach delete event listeners to the delete buttons
            const deleteButtons = document.querySelectorAll('.delete-btn');
            deleteButtons.forEach((button) =>
            {
                button.addEventListener('click', async () =>
                {
                    const docId = button.getAttribute('data-id');
                    try
                    {
                        await deleteDoc(doc(db, `users/${userId}/jobs`, docId));
                        console.log(`Job ${docId} deleted successfully.`);
                    }
                    catch (error)
                    {
                        console.error(`Error deleting job ${docId}:`, error);
                    }
                });
            });

            // Attach change event listeners to the status checkboxes
            const statusCheckboxes = document.querySelectorAll('.status-checkbox');
            statusCheckboxes.forEach((checkbox) =>
            {
                checkbox.addEventListener('change', async () =>
                {
                    const docId = checkbox.getAttribute('data-id');
                    const status = checkbox.getAttribute('data-status');
                    const isChecked = checkbox.checked;
                    const timestamp = isChecked ? new Date().toISOString() : null;

                    try
                    {
                        await updateDoc(doc(db, `users/${userId}/jobs`, docId), {
                            [`status.${status}`]: {
                                checked: isChecked,
                                timestamp: timestamp
                            }
                        });
                        console.log(`Status updated: ${status} - ${isChecked}`);
                    }
                    catch (error)
                    {
                        console.error(`Error updating status: ${status}`, error);
                    }
                });
            });
        });

        // Add new job application
        jobForm.addEventListener('submit', async (e) =>
        {
            e.preventDefault();
            const companyName = document.getElementById('companyName').value;
            const position = document.getElementById('position').value;
            const applyDate = document.getElementById('applyDate').value;

            try
            {
                await addDoc(collection(db, `users/${userId}/jobs`), {
                    companyName,
                    position,
                    applyDate,
                    status: {
                        Apply: { checked: true, timestamp: new Date().toISOString() },
                        Interview: { checked: false, timestamp: null },
                        Rejected: { checked: false, timestamp: null },
                        Hired: { checked: false, timestamp: null }
                    }
                });
                jobForm.reset(); 
            }
            catch (error)
            {
                console.error("Error adding job application:", error);
            }
        });

        // Logout functionality
        logoutButton.addEventListener('click', async () =>
        {
            try
            {
                await signOut(auth);
                localStorage.removeItem('loggedInUserId'); 
                window.location.href = 'index.html'; 
            }
            catch (error)
            {
                console.error("Error logging out:", error);
            }
        });
    }
    else
    {
        // Redirect to login if the user is not authenticated
        window.location.href = 'index.html';
    }
});

// Function to check if a field is already taken
async function isFieldTaken(field, value) 
{
    const querySnapshot = await getDocs(query(collection(db, "users"), where(field, "==", value)));
    return !querySnapshot.empty; // Returns true if the field is already taken
}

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
        // Check if any field is already taken
        const isEmailTaken = await isFieldTaken("email", email);
        const isUsernameTaken = await isFieldTaken("username", username);
        const isFirstNameTaken = await isFieldTaken("firstName", firstName);
        const isLastNameTaken = await isFieldTaken("lastName", lastName);

        if (isEmailTaken) 
        {
            showMessage('Email is already taken.', 'signUpMessage');
            return;
        }

        if (isUsernameTaken) 
        {
            showMessage('Username is already taken.', 'signUpMessage');
            return;
        }

        if (isFirstNameTaken) 
        {
            showMessage('First Name is already taken.', 'signUpMessage');
            return;
        }

        if (isLastNameTaken) 
        {
            showMessage('Last Name is already taken.', 'signUpMessage');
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





