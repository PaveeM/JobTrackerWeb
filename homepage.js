const API_URL = window.location.origin + '/api';

const jobForm = document.getElementById('jobForm');
const jobTableBody = document.getElementById('jobTableBody');
const logoutButton = document.getElementById('logoutButton');

// Check if user is logged in
const token = localStorage.getItem('token');
if (!token)
{
    window.location.href = 'index.html';
}

// Helper: get auth headers
function getAuthHeaders()
{
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

// Helper: format timestamp
function formatTimestamp(timestamp)
{
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

// Load all jobs
async function loadJobs()
{
    try
    {
        const res = await fetch(`${API_URL}/jobs`, {
            headers: getAuthHeaders()
        });

        if (res.status === 401 || res.status === 403)
        {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
            return;
        }

        const jobs = await res.json();
        jobTableBody.innerHTML = "";

        jobs.forEach((job) =>
        {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${job.company_name}</td>
                <td>${job.position}</td>
                <td>
                    <input type="checkbox" class="status-checkbox" data-id="${job.id}" data-field="status_apply" ${job.status_apply ? 'checked' : ''}>
                    <small>${formatTimestamp(job.apply_timestamp)}</small>
                </td>
                <td>
                    <input type="checkbox" class="status-checkbox" data-id="${job.id}" data-field="status_interview" ${job.status_interview ? 'checked' : ''}>
                    <small>${formatTimestamp(job.interview_timestamp)}</small>
                </td>
                <td>
                    <input type="checkbox" class="status-checkbox" data-id="${job.id}" data-field="status_rejected" ${job.status_rejected ? 'checked' : ''}>
                    <small>${formatTimestamp(job.rejected_timestamp)}</small>
                </td>
                <td>
                    <input type="checkbox" class="status-checkbox" data-id="${job.id}" data-field="status_hired" ${job.status_hired ? 'checked' : ''}>
                    <small>${formatTimestamp(job.hired_timestamp)}</small>
                </td>
                <td><button class="delete-btn btn btn-sm btn-danger" data-id="${job.id}">Delete</button></td>
            `;
            jobTableBody.appendChild(row);
        });

        // Attach delete event listeners
        document.querySelectorAll('.delete-btn').forEach((button) =>
        {
            button.addEventListener('click', async () =>
            {
                const jobId = button.getAttribute('data-id');
                try
                {
                    await fetch(`${API_URL}/jobs/${jobId}`, {
                        method: 'DELETE',
                        headers: getAuthHeaders()
                    });
                    loadJobs();
                }
                catch (error)
                {
                    console.error('Error deleting job:', error);
                }
            });
        });

        // Attach checkbox event listeners
        document.querySelectorAll('.status-checkbox').forEach((checkbox) =>
        {
            checkbox.addEventListener('change', async () =>
            {
                const jobId = checkbox.getAttribute('data-id');
                const field = checkbox.getAttribute('data-field');
                const value = checkbox.checked;

                try
                {
                    await fetch(`${API_URL}/jobs/${jobId}/status`, {
                        method: 'PUT',
                        headers: getAuthHeaders(),
                        body: JSON.stringify({ field, value })
                    });
                    loadJobs();
                }
                catch (error)
                {
                    console.error('Error updating status:', error);
                }
            });
        });
    }
    catch (error)
    {
        console.error('Error loading jobs:', error);
    }
}

// Add new job
jobForm.addEventListener('submit', async (e) =>
{
    e.preventDefault();
    const companyName = document.getElementById('companyName').value;
    const position = document.getElementById('position').value;
    const applyDate = document.getElementById('applyDate').value;

    try
    {
        const res = await fetch(`${API_URL}/jobs`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ companyName, position, applyDate })
        });

        if (res.ok)
        {
            jobForm.reset();
            loadJobs();
        }
    }
    catch (error)
    {
        console.error('Error adding job:', error);
    }
});

// Logout
logoutButton.addEventListener('click', () =>
{
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

// Load jobs on page load
loadJobs();