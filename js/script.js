// ==================== UNIVERSITY E-VOTING APPLICATION ====================
// Data Storage Keys
const STORAGE = {
    students: 'students_db',
    currentStudent: 'current_student',
    candidates: 'univ_election_candidates',
    positions: 'election_positions',
    studentVotes: 'student_votes_per_position'
};

// Default positions
const DEFAULT_POSITIONS = [
    { id: "president", title: "President", order: 1 },
    { id: "vicePresident", title: "Vice President", order: 2 },
    { id: "treasurer", title: "Treasurer", order: 3 }
];

// Default candidates
const DEFAULT_CANDIDATES = [
    { id: "president1", name: "Emma Rodriguez", positionId: "president", description: "Sustainability & mental health initiatives", emoji: "🌟" },
    { id: "president2", name: "Daniel Chen", positionId: "president", description: "Tech innovation & research funding", emoji: "⚡" },
    { id: "vpres1", name: "Sophia Laurent", positionId: "vicePresident", description: "Student welfare & inclusive campus", emoji: "🤝" },
    { id: "treasurer1", name: "James Okonkwo", positionId: "treasurer", description: "Budget transparency & scholarships", emoji: "📊" }
];

// ==================== HELPER FUNCTIONS ====================
function getData(key, defaultValue = []) {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    try { return JSON.parse(raw); } catch(e) { return defaultValue; }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Clear entire database (admin function)
function clearDatabase() {
    if (confirm('⚠️ WARNING: This will delete ALL data including students, votes, positions, and candidates. This action cannot be undone. Continue?')) {
        localStorage.clear();
        initializeDatabase();
        return { success: true, msg: 'Database has been reset successfully!' };
    }
    return { success: false, msg: 'Reset cancelled' };
}

// Reset only votes (admin function)
function resetVotes() {
    if (confirm('⚠️ This will reset ALL votes cast by students. Student accounts and election structure will remain. Continue?')) {
        saveData(STORAGE.studentVotes, {});
        const students = getStudents();
        students.forEach(s => {
            s.hasVoted = false;
            s.votesCast = 0;
        });
        saveStudents(students);
        return { success: true, msg: 'All votes have been reset!' };
    }
    return { success: false, msg: 'Reset cancelled' };
}

// Initialize database
function initializeDatabase() {
    if (!localStorage.getItem(STORAGE.positions)) {
        saveData(STORAGE.positions, DEFAULT_POSITIONS);
    }
    if (!localStorage.getItem(STORAGE.candidates)) {
        saveData(STORAGE.candidates, DEFAULT_CANDIDATES);
    }
    if (!localStorage.getItem(STORAGE.studentVotes)) {
        saveData(STORAGE.studentVotes, {});
    }
    if (!localStorage.getItem(STORAGE.students)) {
        saveData(STORAGE.students, []);
    }
}

// Get all positions
function getPositions() {
    return getData(STORAGE.positions, DEFAULT_POSITIONS).sort((a, b) => a.order - b.order);
}

// Add new position
function addPosition(title) {
    if (!title.trim()) return { success: false, msg: 'Position title required' };
    const positions = getPositions();
    const newId = title.toLowerCase().replace(/\s+/g, '');
    if (positions.find(p => p.id === newId)) {
        return { success: false, msg: 'Position already exists' };
    }
    const newPosition = {
        id: newId,
        title: title,
        order: positions.length + 1
    };
    positions.push(newPosition);
    saveData(STORAGE.positions, positions);
    return { success: true, msg: `Position "${title}" added successfully!` };
}

// Delete position
function deletePosition(positionId) {
    const positions = getPositions();
    const candidates = getCandidates();
    const hasCandidates = candidates.some(c => c.positionId === positionId);
    if (hasCandidates) {
        return { success: false, msg: 'Remove all candidates from this position first' };
    }
    const filtered = positions.filter(p => p.id !== positionId);
    saveData(STORAGE.positions, filtered);
    return { success: true, msg: 'Position deleted successfully' };
}

// Get candidates grouped by position
function getCandidatesByPosition() {
    const positions = getPositions();
    const candidates = getCandidates();
    const grouped = {};
    positions.forEach(pos => {
        grouped[pos.id] = {
            title: pos.title,
            id: pos.id,
            candidates: candidates.filter(c => c.positionId === pos.id)
        };
    });
    return grouped;
}

function getCandidates() {
    return getData(STORAGE.candidates, DEFAULT_CANDIDATES);
}

// Add new candidate
function addCandidate(name, positionId, description) {
    if (!name.trim()) return { success: false, msg: 'Candidate name required' };
    const candidates = getCandidates();
    const newId = `cand_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const newCandidate = {
        id: newId,
        name: name,
        positionId: positionId,
        description: description || 'Candidate',
        emoji: '👤'
    };
    candidates.push(newCandidate);
    saveData(STORAGE.candidates, candidates);
    return { success: true, msg: `Candidate "${name}" added successfully!` };
}

// Delete candidate
function deleteCandidate(candidateId) {
    const candidates = getCandidates();
    const filtered = candidates.filter(c => c.id !== candidateId);
    saveData(STORAGE.candidates, filtered);
    return { success: true, msg: 'Candidate deleted successfully' };
}

// Student Management
function getStudents() {
    return getData(STORAGE.students, []);
}

function saveStudents(students) {
    saveData(STORAGE.students, students);
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(STORAGE.currentStudent));
}

function setCurrentUser(user) {
    localStorage.setItem(STORAGE.currentStudent, JSON.stringify(user));
}

function clearCurrentUser() {
    localStorage.removeItem(STORAGE.currentStudent);
}

// Validate university email
function isValidUniversityEmail(email) {
    return email.endsWith('@university.edu');
}

// Vote Management
function getStudentVotes(studentId) {
    const allStudentVotes = getData(STORAGE.studentVotes, {});
    return allStudentVotes[studentId] || {};
}

function saveStudentVote(studentId, positionId, candidateId) {
    const allStudentVotes = getData(STORAGE.studentVotes, {});
    if (!allStudentVotes[studentId]) {
        allStudentVotes[studentId] = {};
    }
    allStudentVotes[studentId][positionId] = candidateId;
    saveData(STORAGE.studentVotes, allStudentVotes);
}

function hasStudentVotedForPosition(studentId, positionId) {
    const studentVotes = getStudentVotes(studentId);
    return !!studentVotes[positionId];
}

function hasStudentCompletedAllVotes(studentId) {
    const positions = getPositions();
    const studentVotes = getStudentVotes(studentId);
    return positions.every(pos => studentVotes[pos.id]);
}

function getVoteResults() {
    const allStudentVotes = getData(STORAGE.studentVotes, {});
    const candidates = getCandidates();
    const votesCount = {};
    
    candidates.forEach(c => { votesCount[c.id] = 0; });
    
    Object.values(allStudentVotes).forEach(studentVotes => {
        Object.values(studentVotes).forEach(candidateId => {
            if (votesCount[candidateId] !== undefined) {
                votesCount[candidateId]++;
            }
        });
    });
    
    return candidates.map(c => ({
        ...c,
        votes: votesCount[c.id] || 0
    }));
}

function castVote(studentId, positionId, candidateId) {
    if (hasStudentVotedForPosition(studentId, positionId)) {
        const position = getPositions().find(p => p.id === positionId);
        return { success: false, msg: `You have already voted for ${position.title}!` };
    }
    
    saveStudentVote(studentId, positionId, candidateId);
    
    const students = getStudents();
    const studentIndex = students.findIndex(s => s.id == studentId);
    if (studentIndex !== -1) {
        const hasCompleted = hasStudentCompletedAllVotes(studentId);
        students[studentIndex].hasVoted = hasCompleted;
        students[studentIndex].votesCast = Object.keys(getStudentVotes(studentId)).length;
        saveStudents(students);
    }
    
    const position = getPositions().find(p => p.id === positionId);
    return { 
        success: true, 
        msg: `Your vote for ${position.title} has been recorded!`,
        completed: hasStudentCompletedAllVotes(studentId)
    };
}

// ==================== AUTHENTICATION ====================
function signUp(name, email, password) {
    if (!name.trim() || !email.trim() || !password.trim()) {
        return { success: false, msg: 'All fields are required' };
    }
    
    if (!isValidUniversityEmail(email)) {
        return { success: false, msg: 'Only @university.edu emails are allowed' };
    }
    
    let students = getStudents();
    if (students.find(s => s.email === email)) {
        return { success: false, msg: 'Email already exists' };
    }
    
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        role: 'student',
        hasVoted: false,
        votesCast: 0,
        createdAt: new Date().toISOString()
    };
    
    students.push(newUser);
    saveStudents(students);
    return { success: true, msg: 'Account created successfully! Please login.' };
}

function login(email, password) {
    // Admin check
    if (email === 'admin@university.edu' && password === 'admin123') {
        const adminUser = { 
            id: 'admin1', 
            name: 'University Administrator', 
            email: email, 
            role: 'admin' 
        };
        setCurrentUser(adminUser);
        return { success: true, msg: 'Admin login successful!', role: 'admin' };
    }
    
    // Student check with university email validation
    if (!isValidUniversityEmail(email)) {
        return { success: false, msg: 'Only @university.edu emails are allowed' };
    }
    
    const students = getStudents();
    const user = students.find(s => s.email === email && s.password === password);
    
    if (!user) {
        return { success: false, msg: 'Invalid email or password' };
    }
    
    setCurrentUser({ 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: 'student' 
    });
    return { success: true, msg: `Welcome ${user.name}!`, role: 'student' };
}

function logout() {
    clearCurrentUser();
    window.location.href = 'index.html';
}

function checkAuth() {
    const currentUser = getCurrentUser();
    const currentPage = window.location.pathname.split('/').pop();
    
    if (!currentUser && currentPage !== 'index.html' && currentPage !== 'login.html' && currentPage !== 'signup.html') {
        window.location.href = 'login.html';
        return null;
    }
    
    if (currentUser && (currentPage === 'login.html' || currentPage === 'signup.html')) {
        if (currentUser.role === 'admin') {
            window.location.href = 'admin-dashboard.html';
        } else {
            window.location.href = 'student-dashboard.html';
        }
        return null;
    }
    
    return currentUser;
}

// ==================== PAGE RENDERING ====================

function renderStudentDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role === 'admin') {
        window.location.href = 'login.html';
        return;
    }
    
    const studentId = currentUser.id;
    const studentVotes = getStudentVotes(studentId);
    const hasCompletedAll = hasStudentCompletedAllVotes(studentId);
    const results = getVoteResults();
    const candidatesByPosition = getCandidatesByPosition();
    const positions = getPositions();
    
    const app = document.getElementById('app');
    
    function showToast(msg, isError = false) {
        const existingToast = document.querySelector('.toast-notification');
        if (existingToast) existingToast.remove();
        
        const toast = document.createElement('div');
        toast.className = `toast-notification fixed bottom-5 right-5 z-50 bg-white shadow-xl rounded-lg px-5 py-3 border-l-4 ${isError ? 'border-red-500 text-red-700' : 'border-green-500 text-green-700'} animate-slide-up`;
        toast.innerHTML = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
    
    const totalPositions = positions.length;
    const votedCount = Object.keys(studentVotes).length;
    const progressPercent = totalPositions > 0 ? (votedCount / totalPositions) * 100 : 0;
    
    app.innerHTML = `
        <div class="max-w-7xl mx-auto p-6">
            <div class="mb-6 flex justify-between items-center flex-wrap gap-4">
                <div>
                    <h1 class="text-3xl font-bold text-gray-800">Welcome, ${escapeHtml(currentUser.name)}</h1>
                    <p class="text-gray-500">${escapeHtml(currentUser.email)}</p>
                </div>
                <button id="logoutBtn" class="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition shadow-md">Logout</button>
            </div>
            
            <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
                <h2 class="text-lg font-bold mb-3">📋 Your Voting Progress</h2>
                <div class="flex justify-between text-sm mb-2">
                    <span>Completed: ${votedCount} of ${totalPositions} positions</span>
                    <span class="font-semibold">${Math.round(progressPercent)}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div class="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500" style="width: ${progressPercent}%"></div>
                </div>
                ${hasCompletedAll ? `
                    <div class="mt-4 bg-green-50 border-l-4 border-green-500 p-3 rounded">
                        <p class="text-green-700 text-sm">✅ Congratulations! You have voted in all positions. Thank you for participating!</p>
                    </div>
                ` : `
                    <div class="mt-4 bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
                        <p class="text-blue-700 text-sm">🗳️ Please vote for each position below. You can vote once per position.</p>
                    </div>
                `}
            </div>
            
            <div class="grid lg:grid-cols-2 gap-8">
                <div class="bg-white rounded-xl shadow-lg p-6">
                    <h2 class="text-xl font-bold mb-4 border-l-4 border-indigo-500 pl-3">🗳️ Cast Your Votes</h2>
                    <div class="space-y-6" id="votingSections">
                        ${positions.map(position => {
                            const positionGroup = candidatesByPosition[position.id];
                            if (!positionGroup || positionGroup.candidates.length === 0) {
                                return `
                                    <div class="border rounded-lg p-4 bg-gray-50">
                                        <h3 class="font-bold text-lg mb-3">${position.title}</h3>
                                        <p class="text-gray-400 text-sm">No candidates available for this position yet.</p>
                                    </div>
                                `;
                            }
                            const hasVoted = hasStudentVotedForPosition(studentId, position.id);
                            const votedCandidateId = getStudentVotes(studentId)[position.id];
                            
                            return `
                                <div class="border rounded-lg p-4 ${hasVoted ? 'bg-green-50' : 'bg-white'}">
                                    <h3 class="font-bold text-lg mb-3 flex justify-between items-center">
                                        <span>${position.title}</span>
                                        ${hasVoted ? '<span class="text-xs bg-green-500 text-white px-2 py-1 rounded-full">✓ Voted</span>' : '<span class="text-xs bg-yellow-500 text-white px-2 py-1 rounded-full">Pending</span>'}
                                    </h3>
                                    <div class="space-y-3">
                                        ${positionGroup.candidates.map(candidate => {
                                            const isSelected = votedCandidateId === candidate.id;
                                            return `
                                                <div class="flex justify-between items-center p-3 rounded-lg border ${isSelected ? 'border-green-500 bg-green-100' : 'border-gray-200'}">
                                                    <div>
                                                        <p class="font-medium">${candidate.emoji} ${escapeHtml(candidate.name)}</p>
                                                        <p class="text-xs text-gray-500">${escapeHtml(candidate.description)}</p>
                                                    </div>
                                                    <button 
                                                        data-position="${position.id}" 
                                                        data-candidate="${candidate.id}" 
                                                        class="voteBtn ${hasVoted ? 'bg-gray-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'} text-white px-4 py-2 rounded-lg transition text-sm font-semibold"
                                                        ${hasVoted ? 'disabled' : ''}>
                                                        ${hasVoted ? (isSelected ? '✓ Voted' : '') : 'Vote'}
                                                    </button>
                                                </div>
                                            `;
                                        }).join('')}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <div class="bg-white rounded-xl shadow-lg p-6">
                    <h2 class="text-xl font-bold mb-4 border-l-4 border-green-500 pl-3">📊 Live Results by Position</h2>
                    <div class="space-y-6">
                        ${positions.map(position => {
                            const positionCandidates = results.filter(r => r.positionId === position.id);
                            const totalVotesForPosition = positionCandidates.reduce((sum, c) => sum + c.votes, 0);
                            const winner = positionCandidates.length > 0 ? positionCandidates.reduce((a, b) => a.votes > b.votes ? a : b) : null;
                            
                            return `
                                <div class="border-b pb-4">
                                    <h3 class="font-bold text-md mb-2 text-indigo-700">${position.title}</h3>
                                    ${positionCandidates.map(c => {
                                        const percent = totalVotesForPosition === 0 ? 0 : ((c.votes / totalVotesForPosition) * 100);
                                        const isWinner = winner && winner.id === c.id && totalVotesForPosition > 0;
                                        return `
                                            <div class="mb-2">
                                                <div class="flex justify-between text-sm mb-1">
                                                    <span>${c.emoji} ${escapeHtml(c.name)} ${isWinner ? '🏆' : ''}</span>
                                                    <span class="font-semibold">${c.votes} vote${c.votes !== 1 ? 's' : ''}</span>
                                                </div>
                                                <div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                                    <div class="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500" style="width: ${percent}%"></div>
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.querySelectorAll('.voteBtn:not([disabled])').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const positionId = btn.getAttribute('data-position');
            const candidateId = btn.getAttribute('data-candidate');
            const result = castVote(studentId, positionId, candidateId);
            showToast(result.msg, !result.success);
            if (result.success) {
                setTimeout(() => renderStudentDashboard(), 1500);
            }
        });
    });
    
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
}

function renderAdminDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        window.location.href = 'login.html';
        return;
    }
    
    const students = getStudents();
    const results = getVoteResults();
    const positions = getPositions();
    const candidates = getCandidates();
    const candidatesByPosition = getCandidatesByPosition();
    
    const app = document.getElementById('app');
    
    function showModal(title, onConfirm, fields) {
        const modalDiv = document.createElement('div');
        modalDiv.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in';
        modalDiv.innerHTML = `
            <div class="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
                <h3 class="text-xl font-bold mb-4">${title}</h3>
                <div id="modalFields"></div>
                <div class="flex justify-end gap-3 mt-6">
                    <button id="modalCancel" class="px-4 py-2 border rounded-lg hover:bg-gray-100">Cancel</button>
                    <button id="modalConfirm" class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Confirm</button>
                </div>
            </div>
        `;
        const fieldsContainer = modalDiv.querySelector('#modalFields');
        fields.forEach(f => {
            const wrapper = document.createElement('div');
            wrapper.className = 'mb-3';
            if (f.type === 'select') {
                wrapper.innerHTML = `<label class="block text-sm font-medium text-gray-700 mb-1">${f.label}</label><select id="field_${f.key}" class="mt-1 w-full border rounded p-2">${f.options.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('')}</select>`;
            } else {
                wrapper.innerHTML = `<label class="block text-sm font-medium text-gray-700 mb-1">${f.label}</label><input type="${f.type || 'text'}" id="field_${f.key}" class="mt-1 w-full border rounded p-2" placeholder="${f.placeholder || ''}">`;
            }
            fieldsContainer.appendChild(wrapper);
        });
        document.body.appendChild(modalDiv);
        modalDiv.querySelector('#modalCancel').addEventListener('click', () => modalDiv.remove());
        modalDiv.querySelector('#modalConfirm').addEventListener('click', () => {
            const values = {};
            fields.forEach(f => { values[f.key] = modalDiv.querySelector(`#field_${f.key}`).value; });
            modalDiv.remove();
            onConfirm(values);
            renderAdminDashboard();
        });
    }
    
    function showToast(msg, isError = false) {
        const toast = document.createElement('div');
        toast.className = `fixed bottom-5 right-5 z-50 bg-white shadow-xl rounded-lg px-5 py-3 border-l-4 ${isError ? 'border-red-500 text-red-700' : 'border-green-500 text-green-700'} animate-slide-up`;
        toast.innerHTML = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
    
    app.innerHTML = `
        <div class="max-w-7xl mx-auto p-6">
            <div class="mb-8 flex justify-between items-center flex-wrap gap-4">
                <div>
                    <h1 class="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                    <p class="text-gray-500">Manage elections, positions, candidates, and monitor votes</p>
                </div>
                <div class="flex gap-3">
                    <button id="resetVotesBtn" class="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition">Reset Votes</button>
                    <button id="clearDatabaseBtn" class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition">Clear Database</button>
                    <button id="logoutBtn" class="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition">Logout</button>
                </div>
            </div>
            
            <div class="grid lg:grid-cols-2 gap-8">
                <!-- Manage Positions -->
                <div class="bg-white rounded-xl shadow-lg p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h2 class="text-xl font-bold border-l-4 border-indigo-500 pl-3">📋 Manage Positions</h2>
                        <button id="addPositionBtn" class="bg-green-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-700">+ Add Position</button>
                    </div>
                    <div class="space-y-2 max-h-64 overflow-y-auto">
                        ${positions.map(pos => `
                            <div class="flex justify-between items-center p-3 border rounded-lg">
                                <span class="font-medium">${escapeHtml(pos.title)}</span>
                                <button data-id="${pos.id}" class="deletePositionBtn text-red-500 hover:text-red-700 text-sm">Delete</button>
                            </div>
                        `).join('')}
                        ${positions.length === 0 ? '<p class="text-gray-400 text-center py-4">No positions created yet</p>' : ''}
                    </div>
                </div>
                
                <!-- Manage Candidates -->
                <div class="bg-white rounded-xl shadow-lg p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h2 class="text-xl font-bold border-l-4 border-green-500 pl-3">👥 Manage Candidates</h2>
                        <button id="addCandidateBtn" class="bg-green-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-700">+ Add Candidate</button>
                    </div>
                    <div class="space-y-4 max-h-64 overflow-y-auto">
                        ${positions.map(pos => {
                            const posCandidates = candidates.filter(c => c.positionId === pos.id);
                            return `
                                <div>
                                    <h3 class="font-semibold text-indigo-600 mb-2">${pos.title}</h3>
                                    ${posCandidates.map(c => `
                                        <div class="flex justify-between items-center p-2 border-b">
                                            <span class="text-sm">${c.emoji} ${escapeHtml(c.name)}</span>
                                            <button data-id="${c.id}" class="deleteCandidateBtn text-red-500 hover:text-red-700 text-xs">Remove</button>
                                        </div>
                                    `).join('')}
                                    ${posCandidates.length === 0 ? '<p class="text-gray-400 text-xs pl-2">No candidates</p>' : ''}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <!-- Results Section -->
                <div class="bg-white rounded-xl shadow-lg p-6 lg:col-span-2">
                    <h2 class="text-xl font-bold mb-4 border-l-4 border-purple-500 pl-3">📊 Election Results</h2>
                    <div class="grid md:grid-cols-3 gap-6">
                        ${positions.map(position => {
                            const positionCandidates = results.filter(r => r.positionId === position.id);
                            const totalVotes = positionCandidates.reduce((sum, c) => sum + c.votes, 0);
                            const winner = positionCandidates.length > 0 ? positionCandidates.reduce((a, b) => a.votes > b.votes ? a : b) : null;
                            return `
                                <div class="border rounded-lg p-4">
                                    <h3 class="font-bold text-lg mb-3 text-indigo-700">${position.title}</h3>
                                    ${positionCandidates.map(c => {
                                        const percent = totalVotes === 0 ? 0 : ((c.votes / totalVotes) * 100);
                                        return `
                                            <div class="mb-3">
                                                <div class="flex justify-between text-sm">
                                                    <span>${c.emoji} ${escapeHtml(c.name)}</span>
                                                    <span class="font-semibold">${c.votes}</span>
                                                </div>
                                                <div class="w-full bg-gray-200 rounded-full h-2">
                                                    <div class="bg-indigo-500 h-2 rounded-full" style="width: ${percent}%"></div>
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                                    ${winner ? `<div class="mt-3 pt-2 border-t text-sm text-green-600">🏆 Winner: ${winner.name} (${winner.votes} votes)</div>` : ''}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <!-- Students List -->
                <div class="bg-white rounded-xl shadow-lg p-6 lg:col-span-2">
                    <h2 class="text-xl font-bold mb-4 border-l-4 border-blue-500 pl-3">👨‍🎓 Registered Students</h2>
                    <div class="overflow-x-auto max-h-96 overflow-y-auto">
                        <table class="w-full text-sm">
                            <thead class="bg-gray-50 sticky top-0">
                                <tr>
                                    <th class="px-3 py-2 text-left">Name</th>
                                    <th class="px-3 py-2 text-left">Email</th>
                                    <th class="px-3 py-2 text-center">Votes Cast</th>
                                    <th class="px-3 py-2 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${students.map(s => {
                                    const studentVotes = getStudentVotes(s.id);
                                    const votedCount = Object.keys(studentVotes).length;
                                    const totalPos = positions.length;
                                    return `
                                        <tr class="border-b hover:bg-gray-50">
                                            <td class="px-3 py-2 font-medium">${escapeHtml(s.name)}</td>
                                            <td class="px-3 py-2 text-xs text-gray-600">${escapeHtml(s.email)}</td>
                                            <td class="px-3 py-2 text-center">${votedCount}/${totalPos}</td>
                                            <td class="px-3 py-2 text-center">
                                                <span class="inline-block px-2 py-1 rounded-full text-xs font-semibold ${votedCount === totalPos ? 'bg-green-100 text-green-700' : votedCount > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}">
                                                    ${votedCount === totalPos ? '✓ Completed' : votedCount > 0 ? 'In Progress' : 'Not Started'}
                                                </span>
                                            </td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('addPositionBtn')?.addEventListener('click', () => {
        showModal('Add New Position', (vals) => {
            const result = addPosition(vals.title);
            showToast(result.msg, !result.success);
        }, [{ key: 'title', label: 'Position Title', placeholder: 'e.g., Secretary' }]);
    });
    
    document.getElementById('addCandidateBtn')?.addEventListener('click', () => {
        showModal('Add New Candidate', (vals) => {
            const result = addCandidate(vals.name, vals.positionId, vals.description);
            showToast(result.msg, !result.success);
        }, [
            { key: 'name', label: 'Candidate Name', placeholder: 'Full name' },
            { key: 'positionId', label: 'Position', type: 'select', options: positions.map(p => ({ value: p.id, label: p.title })) },
            { key: 'description', label: 'Description', placeholder: 'Short bio / platform' }
        ]);
    });
    
    document.querySelectorAll('.deletePositionBtn').forEach(btn => {
        btn.addEventListener('click', () => {
            const result = deletePosition(btn.getAttribute('data-id'));
            showToast(result.msg, !result.success);
            setTimeout(() => renderAdminDashboard(), 1000);
        });
    });
    
    document.querySelectorAll('.deleteCandidateBtn').forEach(btn => {
        btn.addEventListener('click', () => {
            const result = deleteCandidate(btn.getAttribute('data-id'));
            showToast(result.msg, !result.success);
            setTimeout(() => renderAdminDashboard(), 1000);
        });
    });
    
    document.getElementById('resetVotesBtn')?.addEventListener('click', () => {
        const result = resetVotes();
        showToast(result.msg, !result.success);
        if (result.success) setTimeout(() => renderAdminDashboard(), 1000);
    });
    
    document.getElementById('clearDatabaseBtn')?.addEventListener('click', () => {
        const result = clearDatabase();
        showToast(result.msg, !result.success);
        if (result.success) setTimeout(() => renderAdminDashboard(), 1500);
    });
    
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ==================== PAGE INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initializeDatabase();
    
    const currentPage = window.location.pathname.split('/').pop();
    const currentUser = checkAuth();
    
    if (currentPage === 'student-dashboard.html') {
        renderStudentDashboard();
    } else if (currentPage === 'admin-dashboard.html') {
        renderAdminDashboard();
    } else if (currentPage === 'login.html') {
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                const email = document.getElementById('loginEmail').value;
                const password = document.getElementById('loginPassword').value;
                const result = login(email, password);
                const messageDiv = document.getElementById('message');
                messageDiv.innerHTML = `<span class="${result.success ? 'text-green-600' : 'text-red-500'}">${result.msg}</span>`;
                if (result.success) {
                    setTimeout(() => {
                        if (result.role === 'admin') {
                            window.location.href = 'admin-dashboard.html';
                        } else {
                            window.location.href = 'student-dashboard.html';
                        }
                    }, 1000);
                }
            });
        }
    } else if (currentPage === 'signup.html') {
        const signupBtn = document.getElementById('signupBtn');
        if (signupBtn) {
            signupBtn.addEventListener('click', () => {
                const name = document.getElementById('regName').value;
                const email = document.getElementById('regEmail').value;
                const password = document.getElementById('regPassword').value;
                const result = signUp(name, email, password);
                const messageDiv = document.getElementById('message');
                messageDiv.innerHTML = `<span class="${result.success ? 'text-green-600' : 'text-red-500'}">${result.msg}</span>`;
                if (result.success) {
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1500);
                }
            });
        }
    }
});