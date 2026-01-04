// Data State
let attendanceData = JSON.parse(localStorage.getItem('attendanceData')) || [];

// Session Time Mapping
const sessionTimes = {
    "Ibadah 1": "07.00",
    "Ibadah 2": "09.00",
    "Ibadah 3": "11.00",
    "Ibadah 4": "13.30",
    "Ibadah 5": "16.30"
};

// Colors for Chart
const chartColors = {
    "Ibadah 1": 'rgba(255, 99, 132, 0.7)',
    "Ibadah 2": 'rgba(54, 162, 235, 0.7)',
    "Ibadah 3": 'rgba(255, 206, 86, 0.7)',
    "Ibadah 4": 'rgba(75, 192, 192, 0.7)',
    "Ibadah 5": 'rgba(153, 102, 255, 0.7)',
};

// Chart Instance
let myChart = null;

document.addEventListener('DOMContentLoaded', () => {
    // Set default date to today
    document.getElementById('date').valueAsDate = new Date();

    renderTable();
    updateStats();
    initChart();
});

// Form Submission
document.getElementById('attendanceForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const date = document.getElementById('date').value;
    const session = document.getElementById('session').value;
    const count = parseInt(document.getElementById('count').value);

    if (!date || !session || isNaN(count)) {
        alert("Mohon lengkapi semua field!");
        return;
    }

    const newData = {
        id: Date.now(),
        date,
        session,
        time: sessionTimes[session],
        count
    };

    attendanceData.push(newData);
    // Sort by date then time
    attendanceData.sort((a, b) => {
        if (a.date !== b.date) return new Date(a.date) - new Date(b.date);
        return a.time.localeCompare(b.time);
    });

    saveData();
    renderTable();
    updateStats();
    updateChart();

    // Reset inputs but keep date
    document.getElementById('session').value = "";
    document.getElementById('count').value = "";
});

// Save to LocalStorage
function saveData() {
    localStorage.setItem('attendanceData', JSON.stringify(attendanceData));
}

// Render Table
function renderTable() {
    const tbody = document.querySelector('#dataTable tbody');
    tbody.innerHTML = '';

    if (attendanceData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem; color: #94a3b8;">Belum ada data. Silahkan input data baru.</td></tr>';
        return;
    }

    attendanceData.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${formatDate(item.date)}</td>
            <td><span style="font-weight: 500; color: var(--primary);">${item.session}</span></td>
            <td>${item.time}</td>
            <td>${item.count.toLocaleString()}</td>
            <td>
                <button class="btn btn-delete" onclick="deleteData(${item.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ... existing code ...

// Render Jemaat Table
function renderJemaatTable() {
    const tbody = document.querySelector('#jemaatTable tbody');
    const filterValue = document.getElementById('filterSession').value;

    tbody.innerHTML = '';

    // Filter logic
    const filteredData = filterValue === "All"
        ? jemaatData
        : jemaatData.filter(item => item.session === filterValue);

    // Update Counter
    document.getElementById('jemaatCountValue').textContent = filteredData.length;

    if (filteredData.length === 0) {
        const msg = filterValue === "All" ? "Belum ada data jemaat." : `Belum ada data untuk ${filterValue}.`;
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: #94a3b8;">${msg}</td></tr>`;
        return;
    }

    filteredData.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td><span style="font-weight:600; color:var(--primary);">${item.name}</span></td>
            <td>${item.age} Tahun</td>
            <td><span class="badge">${item.group}</span></td>
            <td>${item.session}</td>
            <td>
                <button class="btn btn-delete" onclick="deleteJemaat(${item.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Delete Data
function deleteData(id) {
    if (confirm('Yakin ingin menghapus data ini?')) {
        attendanceData = attendanceData.filter(item => item.id !== id);
        saveData();
        renderTable();
        updateStats();
        updateChart();
    }
}

function clearAllData() {
    if (confirm('PERINGATAN: Ini akan menghapus SEMUA data! Lanjutkan?')) {
        attendanceData = [];
        saveData();
        renderTable();
        updateStats();
        updateChart();
    }
}

// Update Statistics
function updateStats() {
    const totalEntries = attendanceData.length;
    const totalAttendance = attendanceData.reduce((sum, item) => sum + item.count, 0);
    const avg = totalEntries > 0 ? Math.round(totalAttendance / totalEntries) : 0;

    document.getElementById('totalEntries').textContent = totalEntries;
    document.getElementById('totalAttendance').textContent = totalAttendance.toLocaleString();
    document.getElementById('avgAttendance').textContent = avg.toLocaleString();
}

// Chart Initialization
function initChart() {
    const ctx = document.getElementById('mainChart').getContext('2d');

    myChart = new Chart(ctx, {
        type: 'bar', // Mixing Types: Bar for volume, Line for trend
        data: {
            labels: [],
            datasets: [{
                label: 'Jumlah Kehadiran',
                data: [],
                backgroundColor: [],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    updateChart();
}

function updateChart() {
    if (!myChart) return;

    // Grouping logic: We will show average attendance per Session Type
    // Start with 0 for all sessions
    const sessionStats = {
        "Ibadah 1": { sum: 0, count: 0 },
        "Ibadah 2": { sum: 0, count: 0 },
        "Ibadah 3": { sum: 0, count: 0 },
        "Ibadah 4": { sum: 0, count: 0 },
        "Ibadah 5": { sum: 0, count: 0 },
    };

    attendanceData.forEach(item => {
        if (sessionStats[item.session]) {
            sessionStats[item.session].sum += item.count;
            sessionStats[item.session].count += 1;
        }
    });

    const labels = Object.keys(sessionStats);
    const data = labels.map(label => {
        const stat = sessionStats[label];
        return stat.count > 0 ? Math.round(stat.sum / stat.count) : 0;
    });

    const bgColors = labels.map(label => chartColors[label]);

    myChart.data.labels = labels;
    myChart.data.datasets[0].data = data;
    myChart.data.datasets[0].backgroundColor = bgColors;
    myChart.data.datasets[0].label = "Rata-rata Kehadiran per Sesi";
    myChart.update();
}

// Helper: Format Date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Export to Excel
function exportToExcel() {
    if (attendanceData.length === 0) {
        alert("Tidak ada data untuk diexport!");
        return;
    }

    // Transform data for nice export
    const exportData = attendanceData.map(item => ({
        "Tanggal": item.date,
        "Sesi Ibadah": item.session,
        "Waktu": item.time,
        "Jumlah Kehadiran": item.count
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    // Auto-width columns
    const wscols = [
        { wch: 15 },
        { wch: 15 },
        { wch: 10 },
        { wch: 20 }
    ];
    ws['!cols'] = wscols;

    XLSX.utils.book_append_sheet(wb, ws, "Data Kehadiran");
    XLSX.writeFile(wb, "Analisis_Kehadiran_Ibadah.xlsx");
}

// Export to CSV
function exportToCSV() {
    if (attendanceData.length === 0) {
        alert("Tidak ada data untuk diexport!");
        return;
    }

    const headers = ["Tanggal", "Sesi", "Waktu", "Jumlah"];
    const rows = attendanceData.map(item => [
        item.date,
        item.session,
        item.time,
        item.count
    ]);

    let csvContent = "data:text/csv;charset=utf-8,"
        + headers.join(",") + "\n"
        + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "data_kehadiran.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/* =========================================
   NEW FEATURE: JEMAAT DATA & TABS
   ========================================= */

// Tab Switching Logic
function switchTab(tabName) {
    // Hide all sections
    document.querySelectorAll('.main-section').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));

    // Show selected
    document.getElementById(tabName + '-section').classList.add('active');

    // Update button state (Approximate match)
    const buttons = document.querySelectorAll('.nav-tab');
    if (tabName === 'dashboard') buttons[0].classList.add('active');
    if (tabName === 'jemaat') buttons[1].classList.add('active');
}

// Jemaat Data State
let jemaatData = JSON.parse(localStorage.getItem('jemaatData')) || [];

// Jemaat Form Listener
document.getElementById('jemaatForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('jName').value;
    const age = parseInt(document.getElementById('jAge').value);
    const session = document.getElementById('jSession').value;

    if (!name || isNaN(age) || !session) {
        alert("Mohon lengkapi data jemaat!");
        return;
    }

    const group = getAgeGroup(age);

    const newJemaat = {
        id: Date.now(),
        name,
        age,
        group,
        session
    };

    jemaatData.push(newJemaat);
    saveJemaatData();
    renderJemaatTable();

    // Reset Form
    document.getElementById('jName').value = "";
    document.getElementById('jAge').value = "";
    document.getElementById('jSession').value = "";
    document.getElementById('ageGroupPreview').textContent = "";
});

// Age Group Logic
function getAgeGroup(age) {
    if (age <= 15) return "0 - 15 (Anak-anak)";
    if (age <= 40) return "15 - 40 (Dewasa Muda)";
    return "40 - 80 (Dewasa/Lansia)";
}

// Preview Age Group on Input
document.getElementById('jAge').addEventListener('input', (e) => {
    const age = parseInt(e.target.value);
    const preview = document.getElementById('ageGroupPreview');
    if (!isNaN(age)) {
        preview.textContent = "Kelompok: " + getAgeGroup(age);
    } else {
        preview.textContent = "";
    }
});

// Pagination State
let currentPage = 1;
const rowsPerPage = 10;

function handleFilterChange() {
    currentPage = 1;
    renderJemaatTable();
}

// Render Jemaat Table (with Pagination)
function renderJemaatTable() {
    const tbody = document.querySelector('#jemaatTable tbody');
    const filterValue = document.getElementById('filterSession').value;

    tbody.innerHTML = '';

    // Filter logic
    const filteredData = filterValue === "All"
        ? jemaatData
        : jemaatData.filter(item => item.session === filterValue);

    // Update Counter
    document.getElementById('jemaatCountValue').textContent = filteredData.length;

    if (filteredData.length === 0) {
        const msg = filterValue === "All" ? "Belum ada data jemaat." : `Belum ada data untuk ${filterValue}.`;
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: #94a3b8;">${msg}</td></tr>`;
        updatePaginationControls(0);
        return;
    }

    // Pagination Logic
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);

    // Boundary checks
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const pageData = filteredData.slice(startIndex, endIndex);

    pageData.forEach((item, index) => {
        const tr = document.createElement('tr');
        // Calculate correct sequential number: startIndex + index + 1
        const seqNum = startIndex + index + 1;

        tr.innerHTML = `
            <td>${seqNum}</td>
            <td><span style="font-weight:600; color:var(--primary);">${item.name}</span></td>
            <td>${item.age} Tahun</td>
            <td><span class="badge">${item.group}</span></td>
            <td>${item.session}</td>
            <td>
                <button class="btn btn-delete" onclick="deleteJemaat(${item.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    updatePaginationControls(totalPages);
    updateStatisticalAnalysis();
}

function changePage(direction) {
    currentPage += direction;
    renderJemaatTable();
}

function updatePaginationControls(totalPages) {
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const pageInfo = document.getElementById('pageInfo');

    if (!prevBtn || !nextBtn || !pageInfo) return;

    if (totalPages === 0) {
        pageInfo.textContent = "Page 0 of 0";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        prevBtn.style.opacity = "0.5";
        nextBtn.style.opacity = "0.5";
        return;
    }

    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;

    prevBtn.style.opacity = prevBtn.disabled ? "0.5" : "1";
    nextBtn.style.opacity = nextBtn.disabled ? "0.5" : "1";
}

// Save Jemaat Data
function saveJemaatData() {
    localStorage.setItem('jemaatData', JSON.stringify(jemaatData));
}

// Delete Jemaat
function deleteJemaat(id) {
    if (confirm('Hapus data jemaat ini?')) {
        jemaatData = jemaatData.filter(item => item.id !== id);
        saveJemaatData();
        renderJemaatTable();
    }
}

// Clear All Jemaat
function clearJemaatData() {
    if (confirm('HAPUS SEMUA data jemaat?')) {
        jemaatData = [];
        saveJemaatData();
        renderJemaatTable();
    }
}

// Export Jemaat Excel (Multi-sheet)
function exportJemaatToExcel() {
    if (jemaatData.length === 0) {
        alert("Data kosong!");
        return;
    }

    const wb = XLSX.utils.book_new();
    const sessions = ["Ibadah 1", "Ibadah 2", "Ibadah 3", "Ibadah 4", "Ibadah 5"];
    let sheetAdded = false;

    sessions.forEach(session => {
        // Filter data for this session
        const sessionData = jemaatData.filter(item => item.session === session);

        if (sessionData.length > 0) {
            sheetAdded = true;

            // Map data
            const exportData = sessionData.map((item, index) => ({
                "No": index + 1,
                "Nama Jemaat": item.name,
                "Usia": item.age,
                "Kelompok Usia": item.group
            }));

            // Add Total Row
            exportData.push({
                "No": "",
                "Nama Jemaat": "TOTAL JEMAAT",
                "Usia": "",
                "Kelompok Usia": sessionData.length + " Orang"
            });

            const ws = XLSX.utils.json_to_sheet(exportData);

            // Set Column Widths
            ws['!cols'] = [{ wch: 5 }, { wch: 25 }, { wch: 10 }, { wch: 25 }];

            // Append sheet with Session Name
            XLSX.utils.book_append_sheet(wb, ws, session);
        }
    });

    if (!sheetAdded) {
        alert("Data ditemukan tapi tidak mencocoki sesi yang ada.");
        return;
    }

    XLSX.writeFile(wb, "Data_Jemaat_Per_Sesi.xlsx");
}

// Update Statistical Analysis (Automatic Conclusion)
function updateStatisticalAnalysis() {
    const analysisContainer = document.getElementById('statAnalysis');
    if (!analysisContainer) return;

    // 1. Data Source: Use attendanceData (Same as Chart) to ensure consistency
    if (attendanceData.length === 0) {
        analysisContainer.innerHTML = '<p style="color: #64748B;"><em>Data belum cukup untuk menghasilkan analisis. Silahkan input data pada Dashboard.</em></p>';
        return;
    }

    // 2. Aggregate Data per Session (Avg Calculation)
    const sessions = ["Ibadah 1", "Ibadah 2", "Ibadah 3", "Ibadah 4", "Ibadah 5"];
    const sessionStats = {}; // { "Ibadah 1": {sum: 0, count: 0} }

    // Init
    sessions.forEach(s => sessionStats[s] = { sum: 0, count: 0 });

    // Aggregate
    let totalSampleCount = 0;
    attendanceData.forEach(item => {
        if (sessionStats[item.session]) {
            sessionStats[item.session].sum += item.count;
            sessionStats[item.session].count += 1;
            totalSampleCount += item.count;
        }
    });

    // Calculate Averages per Session
    const avgPerSession = sessions.map(s => {
        const stat = sessionStats[s];
        return stat.count > 0 ? stat.sum / stat.count : 0;
    });

    // 3. Statistical Calculations
    // Valid values only (sessions that have data)
    const validAvgs = avgPerSession.filter(v => v > 0);
    if (validAvgs.length < 2) {
        analysisContainer.innerHTML = '<p style="color: #64748B;"><em>Data masih terlalu sedikit untuk melihat pola antar sesi.</em></p>';
        return;
    }

    // Global Average of the Averages (Grand Mean)
    const grandMean = validAvgs.reduce((a, b) => a + b, 0) / validAvgs.length;

    // Standard Deviation
    const squareDiffs = validAvgs.map(v => Math.pow(v - grandMean, 2));
    const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / validAvgs.length;
    const stdDev = Math.sqrt(avgSquareDiff);

    // Min & Max
    const maxVal = Math.max(...avgPerSession);
    const minVal = Math.min(...avgPerSession.filter(v => v > 0)); // Min of non-zero

    // Identifies Sessions
    const maxSessions = sessions.filter((s, i) => avgPerSession[i] === maxVal);
    const minSessions = sessions.filter((s, i) => avgPerSession[i] === minVal);

    // Trend Analysis (Simple Slope)
    // Compare first half vs second half averages
    let trend = "Fluktuatif (naik-turun)";
    const mid = Math.floor(validAvgs.length / 2);
    const firstHalfAvg = validAvgs.slice(0, mid).reduce((a, b) => a + b, 0) / mid || 0;
    const secondHalfAvg = validAvgs.slice(mid).reduce((a, b) => a + b, 0) / (validAvgs.length - mid) || 0;

    if (firstHalfAvg > secondHalfAvg * 1.1) trend = "Cenderung menurun dari pagi ke sore";
    else if (secondHalfAvg > firstHalfAvg * 1.1) trend = "Cenderung meningkat ke arah sore";
    else trend = "Relatif stabil sepanjang hari";

    // 4. Generate Text
    let html = '<ul style="padding-left: 1.5rem; margin: 0;">';

    // Q1: Karakteristik
    html += `<li style="margin-bottom: 0.5rem;">
        <strong>Karakteristik Kehadiran:</strong> 
        Berdasarkan total sampel <strong>${totalSampleCount.toLocaleString()} kehadiran</strong>, rata-rata tingkat kehadiran adalah <strong>${Math.round(grandMean)} orang</strong> per sesi. 
        Simpangan baku sebesar ${stdDev.toFixed(1)}, menunjukkan variasi yang ${stdDev > 15 ? "signifikan" : "wajar"} antar waktu ibadah.
    </li>`;

    // Q2: Perbedaan
    const diffPercent = minVal > 0 ? ((maxVal - minVal) / minVal * 100).toFixed(0) + "%" : "sangat besar";
    html += `<li style="margin-bottom: 0.5rem;">
        <strong>Perbedaan Antar Sesi:</strong> 
        Terdapat perbedaan densitas kehadiran sebesar <strong>${diffPercent}</strong> antara sesi terpadat dan tersepi.
    </li>`;

    // Q3: Tertinggi & Terendah
    html += `<li style="margin-bottom: 0.5rem;">
        <strong>Sesi Ekstrem:</strong> 
        Waktu ibadah paling diminati adalah <span style="color:var(--primary); font-weight:bold;">${maxSessions.join(", ")}</span> (Rata-rata ${Math.round(maxVal)}), 
        sedangkan yang paling sepi adalah <span style="color:red; font-weight:bold;">${minSessions.join(", ")}</span>.
    </li>`;

    // Q4: Pola Distribusi
    html += `<li>
        <strong>Pola Distribusi:</strong> 
        Secara keseluruhan, tren kehadiran jemaat dewasa muda terpantau <strong>${trend.toLowerCase()}</strong>.
    </li>`;

    html += '</ul>';

    analysisContainer.innerHTML = html;
}

// Initial Render for Jemaat & Analysis
renderJemaatTable();
updateStatisticalAnalysis();
