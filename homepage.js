import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, onSnapshot, deleteDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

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

onAuthStateChanged(auth, (user) => {
    if (user) {
        const userId = user.uid;

        // Fetch and display existing job applications in real-time
        const jobQuery = query(collection(db, `users/${userId}/jobs`));
        onSnapshot(jobQuery, (snapshot) => {
            jobTableBody.innerHTML = ""; // Clear existing rows
            snapshot.forEach((doc) => {
                const job = doc.data();
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${job.companyName}</td>
                    <td>${job.position}</td>
                    <td>${job.applyDate}</td>
                    <td>
                        <select class="status-select" data-id="${doc.id}">
                            <option value="Apply" ${job.status === "Apply" ? "selected" : ""}>Apply</option>
                            <option value="Interview" ${job.status === "Interview" ? "selected" : ""}>Interview</option>
                            <option value="Rejected" ${job.status === "Rejected" ? "selected" : ""}>Rejected</option>
                            <option value="Hired" ${job.status === "Hired" ? "selected" : ""}>Hired</option>
                        </select>
                    </td>
                    <td><button class="delete-btn" data-id="${doc.id}">Delete</button></td>
                `;
                jobTableBody.appendChild(row);
            });

            // Attach delete event listeners to the delete buttons
            const deleteButtons = document.querySelectorAll('.delete-btn');
            deleteButtons.forEach((button) => {
                button.addEventListener('click', async () => {
                    const docId = button.getAttribute('data-id');
                    try {
                        await deleteDoc(doc(db, `users/${userId}/jobs`, docId));
                        console.log(`Job ${docId} deleted successfully.`);
                    } catch (error) {
                        console.error(`Error deleting job ${docId}:`, error);
                    }
                });
            });

            // Attach change event listeners to the status dropdowns
            const statusSelects = document.querySelectorAll('.status-select');
            statusSelects.forEach((select) => {
                select.addEventListener('change', async () => {
                    const docId = select.getAttribute('data-id');
                    const newStatus = select.value;
                    try {
                        await updateDoc(doc(db, `users/${userId}/jobs`, docId), { status: newStatus });
                        console.log(`Job ${docId} status updated to ${newStatus}`);
                    } catch (error) {
                        console.error(`Error updating status for job ${docId}:`, error);
                    }
                });
            });
        });

        // Add new job application
        jobForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const companyName = document.getElementById('companyName').value;
            const position = document.getElementById('position').value;
            const applyDate = document.getElementById('applyDate').value;

            try {
                await addDoc(collection(db, `users/${userId}/jobs`), {
                    companyName,
                    position,
                    applyDate,
                    status: "Apply", // Default status
                });
                jobForm.reset(); // Clear the form
            } catch (error) {
                console.error("Error adding job application:", error);
            }
        });

        // Logout functionality
        logoutButton.addEventListener('click', async () => {
            try {
                await signOut(auth);
                localStorage.removeItem('loggedInUserId'); // Clear local storage
                window.location.href = 'index.html'; // Redirect to login page
            } catch (error) {
                console.error("Error logging out:", error);
            }
        });
    } else {
        // Redirect to login if the user is not authenticated
        window.location.href = 'index.html';
    }
});

