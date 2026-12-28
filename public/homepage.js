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
        jobTableBody.replaceChildren();

        const statusColumns = [
            { field: 'status_apply', timestampKey: 'apply_timestamp' },
            { field: 'status_interview', timestampKey: 'interview_timestamp' },
            { field: 'status_rejected', timestampKey: 'rejected_timestamp' },
            { field: 'status_hired', timestampKey: 'hired_timestamp' }
        ];

        jobs.forEach((job) =>
        {
            const row = document.createElement('tr');

            const companyCell = document.createElement('td');
            companyCell.textContent = job.company_name;
            row.appendChild(companyCell);

            const positionCell = document.createElement('td');
            positionCell.textContent = job.position;
            row.appendChild(positionCell);

            statusColumns.forEach(({ field, timestampKey }) =>
            {
                const cell = document.createElement('td');

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.className = 'status-checkbox';
                checkbox.checked = Boolean(job[field]);
                checkbox.addEventListener('change', async () =>
                {
                    try
                    {
                        await fetch(`${API_URL}/jobs/${encodeURIComponent(job.id)}/status`, {
                            method: 'PUT',
                            headers: getAuthHeaders(),
                            body: JSON.stringify({ field, value: checkbox.checked })
                        });
                        loadJobs();
                    }
                    catch (error)
                    {
                        console.error('Error updating status:', error);
                    }
                });

                const timestampEl = document.createElement('small');
                timestampEl.textContent = formatTimestamp(job[timestampKey]);

                cell.appendChild(checkbox);
                cell.appendChild(document.createTextNode(' '));
                cell.appendChild(timestampEl);
                row.appendChild(cell);
            });

            const actionsCell = document.createElement('td');
            const deleteButton = document.createElement('button');
            deleteButton.className = 'delete-btn btn btn-sm btn-danger';
            deleteButton.textContent = 'Delete';
            deleteButton.addEventListener('click', async () =>
            {
                try
                {
                    await fetch(`${API_URL}/jobs/${encodeURIComponent(job.id)}`, {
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
            actionsCell.appendChild(deleteButton);
            row.appendChild(actionsCell);

            jobTableBody.appendChild(row);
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