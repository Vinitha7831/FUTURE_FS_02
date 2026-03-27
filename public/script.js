// API base URL
const API_URL = 'http://localhost:5000/api';

// Check if user is logged in
let token = localStorage.getItem('token');
let allLeads = []; // Store all leads for filtering

// Redirect to login if no token and not on login page
if (!token && !window.location.pathname.includes('login.html')) {
    window.location.href = 'login.html';
}

// Handle login
if (window.location.pathname.includes('login.html')) {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const errorMsg = document.getElementById('errorMsg');

            try {
                const response = await fetch(`${API_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('username', data.username);
                    window.location.href = 'index.html';
                } else {
                    errorMsg.textContent = data.error || 'Login failed';
                }
            } catch (error) {
                errorMsg.textContent = 'Connection error. Please try again.';
            }
        });
    }
}

// Dashboard functionality
if (window.location.pathname.includes('index.html')) {
    // Display username
    const username = localStorage.getItem('username');
    if (username) {
        document.getElementById('username').textContent = username;
    }

    // Load dashboard data
    loadAnalytics();
    loadLeads();

    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = 'login.html';
    });

    // Modal functionality
    const modal = document.getElementById('notesModal');
    const closeBtn = document.getElementsByClassName('close')[0];
    
    if (closeBtn) {
        closeBtn.onclick = () => {
            modal.style.display = 'none';
        };
    }

    window.onclick = (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };

    // Add Note Button
    const addNoteBtn = document.getElementById('addNoteBtn');
    if (addNoteBtn) {
        addNoteBtn.addEventListener('click', async () => {
            const note = document.getElementById('newNote').value;
            if (!note.trim()) {
                alert('Please enter a note');
                return;
            }

            const leadId = window.currentLeadId;
            
            if (!leadId) {
                alert('Error: No lead selected');
                return;
            }

            try {
                const response = await fetch(`${API_URL}/leads/${leadId}/notes`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ note: note })
                });

                if (response.ok) {
                    document.getElementById('newNote').value = '';
                    await loadNotes(leadId);
                    alert('Note added successfully!');
                } else {
                    const error = await response.json();
                    alert('Error adding note: ' + (error.error || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error adding note:', error);
                alert('Error adding note. Please make sure the server is running.');
            }
        });
    }

    // Search and Filter Event Listeners
    const searchInput = document.getElementById('searchInput');
    const filterStatus = document.getElementById('filterStatus');
    const clearFilters = document.getElementById('clearFilters');

    if (searchInput) {
        searchInput.addEventListener('keyup', function() {
            applyFilterAndSearch();
        });
    }

    if (filterStatus) {
        filterStatus.addEventListener('change', function() {
            applyFilterAndSearch();
        });
    }

    if (clearFilters) {
        clearFilters.addEventListener('click', function() {
            if (searchInput) searchInput.value = '';
            if (filterStatus) filterStatus.value = 'all';
            applyFilterAndSearch();
        });
    }
}

// Load analytics
async function loadAnalytics() {
    try {
        const response = await fetch(`${API_URL}/analytics`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        document.getElementById('totalLeads').textContent = data.total;
        document.getElementById('newLeads').textContent = data.new;
        document.getElementById('contactedLeads').textContent = data.contacted;
        document.getElementById('convertedLeads').textContent = data.converted;
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

// Load all leads
async function loadLeads() {
    try {
        const response = await fetch(`${API_URL}/leads`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        allLeads = await response.json();
        applyFilterAndSearch();
        
        // Initialize and update charts on first load
        if (!statusChart && !sourceChart) {
            initCharts();
        }
        updateCharts(allLeads);
    } catch (error) {
        console.error('Error loading leads:', error);
        const tbody = document.getElementById('leadsTableBody');
        if (tbody) {
            tbody.innerHTML = '·<td colspan="7" style="text-align: center; color: red;">Error loading leads. Make sure server is running.健康·';
        }
    }
}

// Apply filter and search
function applyFilterAndSearch() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('filterStatus')?.value || 'all';
    
    let filteredLeads = [...allLeads];
    
    // Apply status filter
    if (statusFilter !== 'all') {
        filteredLeads = filteredLeads.filter(lead => lead.status === statusFilter);
    }
    
    // Apply search filter
    if (searchTerm) {
        filteredLeads = filteredLeads.filter(lead => 
            lead.name.toLowerCase().includes(searchTerm) || 
            lead.email.toLowerCase().includes(searchTerm)
        );
    }
    
    displayLeads(filteredLeads);
}

// Display leads in table
function displayLeads(leads) {
    const tbody = document.getElementById('leadsTableBody');
    
    if (!tbody) return;
    
    if (leads.length === 0) {
        tbody.innerHTML = '·<td colspan="7" style="text-align: center;">No leads found健康·';
        return;
    }

    tbody.innerHTML = leads.map(lead => `
        <tr>
            <td>${escapeHtml(lead.name)}</td>
            <td>${escapeHtml(lead.email)}</td>
            <td>${lead.phone || '-'}</td>
            <td>${lead.source || 'website'}</td>
            <td>
                <select class="status-select" data-id="${lead.id}">
                    <option value="new" ${lead.status === 'new' ? 'selected' : ''}>New</option>
                    <option value="contacted" ${lead.status === 'contacted' ? 'selected' : ''}>Contacted</option>
                    <option value="converted" ${lead.status === 'converted' ? 'selected' : ''}>Converted</option>
                </select>
            </td>
            <td>${new Date(lead.created_at).toLocaleDateString()}</td>
            <td>
                <button class="btn-notes" onclick="openNotes(${lead.id})" style="padding: 5px 10px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; margin-right: 5px;">📝 Notes</button>
                <button class="btn-edit" onclick="editLead(${lead.id}, '${escapeHtml(lead.name)}', '${escapeHtml(lead.email)}', '${lead.phone || ''}')" style="margin: 0 5px; padding: 5px 10px; background: #ffc107; color: #333; border: none; border-radius: 5px; cursor: pointer;">✏️ Edit</button>
                <button class="btn-delete" onclick="deleteLead(${lead.id})" style="padding: 5px 10px; background: #dc3545; color: white; border: none; border-radius: 5px; cursor: pointer;">🗑️ Delete</button>
            </td>
        </tr>
    `).join('');

    // Add event listeners for status changes
    document.querySelectorAll('.status-select').forEach(select => {
        select.addEventListener('change', async (e) => {
            const leadId = select.dataset.id;
            const newStatus = select.value;
            
            try {
                const response = await fetch(`${API_URL}/leads/${leadId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ status: newStatus })
                });

                if (response.ok) {
                    loadAnalytics();
                    loadLeads();
                }
            } catch (error) {
                console.error('Error updating status:', error);
            }
        });
    });
}

// Open notes modal
window.openNotes = async function(leadId) {
    const modal = document.getElementById('notesModal');
    const newNoteTextarea = document.getElementById('newNote');
    
    if (!modal) return;
    
    window.currentLeadId = leadId;
    
    if (newNoteTextarea) {
        newNoteTextarea.value = '';
    }
    
    modal.style.display = 'block';
    await loadNotes(leadId);
};

// Load notes for a lead
async function loadNotes(leadId) {
    try {
        const response = await fetch(`${API_URL}/leads/${leadId}/notes`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const notes = await response.json();
        
        const notesList = document.getElementById('notesList');
        
        if (!notesList) return;
        
        if (notes.length === 0) {
            notesList.innerHTML = '<p>No notes yet. Add your first follow-up note!</p>';
            return;
        }
        
        notesList.innerHTML = notes.map(note => `
            <div class="note-item">
                <div class="note-date">${new Date(note.created_at).toLocaleString()}</div>
                <div class="note-text">${escapeHtml(note.note)}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading notes:', error);
        const notesList = document.getElementById('notesList');
        if (notesList) {
            notesList.innerHTML = '<p style="color: red;">Error loading notes</p>';
        }
    }
}

// Edit lead
window.editLead = async function(id, currentName, currentEmail, currentPhone) {
    const newName = prompt('Edit Name:', currentName);
    if (!newName) return;
    
    const newEmail = prompt('Edit Email:', currentEmail);
    if (!newEmail) return;
    
    const newPhone = prompt('Edit Phone:', currentPhone || '');
    
    try {
        const response = await fetch(`${API_URL}/leads/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ 
                name: newName, 
                email: newEmail, 
                phone: newPhone 
            })
        });
        
        if (response.ok) {
            alert('✅ Lead updated successfully!');
            loadLeads();
            loadAnalytics();
        } else {
            const error = await response.json();
            alert('❌ Error updating lead: ' + (error.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error updating lead:', error);
        alert('❌ Error updating lead. Please make sure the server is running.');
    }
};

// Delete lead
window.deleteLead = async function(id) {
    if (!confirm('⚠️ Are you sure you want to delete this lead?\n\nThis will also delete all associated notes.\nThis action cannot be undone!')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/leads/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Lead deleted successfully!');
            loadLeads(); // Refresh the leads list
            loadAnalytics(); // Refresh analytics
        } else {
            alert('❌ Error deleting lead: ' + (data.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error deleting lead:', error);
        alert('❌ Error deleting lead. Please make sure the server is running.');
    }
};

// Initialize charts
let statusChart, sourceChart;

function initCharts() {
    const statusCtx = document.getElementById('statusChart')?.getContext('2d');
    const sourceCtx = document.getElementById('sourceChart')?.getContext('2d');
    
    if (statusCtx) {
        statusChart = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['New', 'Contacted', 'Converted'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: ['#17a2b8', '#ffc107', '#28a745'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    if (sourceCtx) {
        sourceChart = new Chart(sourceCtx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Leads',
                    data: [],
                    backgroundColor: '#667eea',
                    borderColor: '#764ba2',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
}

// Update charts with data
function updateCharts(leads) {
    if (!statusChart && !sourceChart) return;
    
    // Update status chart
    const statusCounts = {
        new: leads.filter(l => l.status === 'new').length,
        contacted: leads.filter(l => l.status === 'contacted').length,
        converted: leads.filter(l => l.status === 'converted').length
    };
    
    if (statusChart) {
        statusChart.data.datasets[0].data = [statusCounts.new, statusCounts.contacted, statusCounts.converted];
        statusChart.update();
    }
    
    // Update source chart
    const sourceMap = new Map();
    leads.forEach(lead => {
        const source = lead.source || 'website';
        sourceMap.set(source, (sourceMap.get(source) || 0) + 1);
    });
    
    const sources = Array.from(sourceMap.keys());
    const counts = Array.from(sourceMap.values());
    
    if (sourceChart) {
        sourceChart.data.labels = sources;
        sourceChart.data.datasets[0].data = counts;
        sourceChart.update();
    }
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}