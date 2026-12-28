const pool = require('../config/db');

// Get all jobs
exports.getJobs = async (req, res) => {
    try {
        const [jobs] = await pool.query(
            'SELECT * FROM jobs WHERE user_id = ? ORDER BY apply_date DESC',
            [req.user.id]
        );
        res.json(jobs);
    } catch (err) {
        console.error('GetJobs error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

const POSITIVE_INT_REGEX = /^\d+$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(dateStr) {
    if (typeof dateStr !== 'string' || !ISO_DATE_REGEX.test(dateStr)) {
        return false;
    }
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

// Add a job
exports.addJob = async (req, res) => {
    try {
        const { companyName, position, applyDate } = req.body;

        if (
            typeof companyName !== 'string' ||
            typeof position !== 'string' ||
            typeof applyDate !== 'string'
        ) {
            return res.status(400).json({ error: 'Company name, position, and apply date are required.' });
        }

        const trimmedCompany = companyName.trim();
        const trimmedPosition = position.trim();

        if (!trimmedCompany || !trimmedPosition || !applyDate.trim()) {
            return res.status(400).json({ error: 'Company name, position, and apply date are required.' });
        }

        if (trimmedCompany.length > 255 || trimmedPosition.length > 255) {
            return res.status(400).json({ error: 'Company name and position must be 255 characters or fewer.' });
        }

        if (!isValidDateString(applyDate.trim())) {
            return res.status(400).json({ error: 'Invalid apply date format (expected YYYY-MM-DD).' });
        }

        const [result] = await pool.query(
            `INSERT INTO jobs (user_id, company_name, position, apply_date, status_apply, apply_timestamp)
             VALUES (?, ?, ?, ?, true, NOW())`,
            [req.user.id, trimmedCompany, trimmedPosition, applyDate.trim()]
        );

        const [newJob] = await pool.query('SELECT * FROM jobs WHERE id = ?', [result.insertId]);

        res.status(201).json({ message: 'Job added successfully.', job: newJob[0] });

    } catch (err) {
        console.error('AddJob error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

// Update job status
exports.updateJobStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { field, value } = req.body;

        if (!POSITIVE_INT_REGEX.test(id)) {
            return res.status(400).json({ error: 'Invalid job ID.' });
        }

        const allowedFields = ['status_apply', 'status_interview', 'status_rejected', 'status_hired'];
        const timestampMap = {
            'status_apply': 'apply_timestamp',
            'status_interview': 'interview_timestamp',
            'status_rejected': 'rejected_timestamp',
            'status_hired': 'hired_timestamp'
        };

        if (!allowedFields.includes(field)) {
            return res.status(400).json({ error: 'Invalid field.' });
        }

        if (typeof value !== 'boolean') {
            return res.status(400).json({ error: 'Status value must be a boolean.' });
        }

        const [existing] = await pool.query(
            'SELECT id FROM jobs WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ error: 'Job not found.' });
        }

        const tsField = timestampMap[field];
        const tsValue = value ? new Date() : null;

        await pool.query(
            `UPDATE jobs SET ${field} = ?, ${tsField} = ? WHERE id = ? AND user_id = ?`,
            [value, tsValue, id, req.user.id]
        );

        const [updatedJob] = await pool.query('SELECT * FROM jobs WHERE id = ?', [id]);

        res.json({ message: 'Job updated successfully.', job: updatedJob[0] });

    } catch (err) {
        console.error('UpdateJob error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

// Delete a job
exports.deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!POSITIVE_INT_REGEX.test(id)) {
            return res.status(400).json({ error: 'Invalid job ID.' });
        }

        const [result] = await pool.query(
            'DELETE FROM jobs WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Job not found.' });
        }

        res.json({ message: 'Job deleted successfully.' });

    } catch (err) {
        console.error('DeleteJob error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};