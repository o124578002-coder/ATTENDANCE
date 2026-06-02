let html5QrCode;
let currentClass = "";
let scannedToday = JSON.parse(localStorage.getItem('attendance') || '[]');

// Load saved data on page load
window.onload = loadTable;

function startScanner() {
  currentClass = document.getElementById('className').value;
  if (!currentClass) {
    alert("Enter class code first!");
    return;
  }

  html5QrCode = new Html5Qrcode("reader");

  html5QrCode.start(
    { facingMode: "environment" }, // Use back camera
    { fps: 10, qrbox: 250 },
    onScanSuccess
  ).catch(err => alert("Camera error: " + err));
}

function onScanSuccess(decodedText) {
  // decodedText = Student ID from QR
  let time = new Date().toLocaleTimeString();
  let date = new Date().toLocaleDateString();

  let record = { time, date, studentId: decodedText, class: currentClass };

  // Prevent duplicate scan in 5 seconds
  let lastScan = scannedToday[scannedToday.length - 1];
  if (lastScan && lastScan.studentId === decodedText) return;

  scannedToday.push(record);
  localStorage.setItem('attendance', JSON.stringify(scannedToday));

  document.getElementById('result').innerText = `✅ ${decodedText} marked present`;
  setTimeout(() => document.getElementById('result').innerText = "", 2000);

  loadTable();
}

function loadTable() {
  let table = document.getElementById('attendanceTable');
  table.innerHTML = "<tr><th>Time</th><th>Student ID</th><th>Class</th></tr>";

  let today = new Date().toLocaleDateString();
  scannedToday.filter(r => r.date === today).forEach(r => {
    table.innerHTML += `<tr><td>${r.time}</td><td>${r.studentId}</td><td>${r.class}</td></tr>`;
  });
}

function exportCSV() {
  let csv = "Time,Date,StudentID,Class\n";
  scannedToday.forEach(r => {
    csv += `${r.time},${r.date},${r.studentId},${r.class}\n`;
  });

  let blob = new Blob([csv], { type: 'text/csv' });
  let url = URL.createObjectURL(blob);
  let a = document.createElement('a');
  a.href = url;
  a.download = `attendance_${new Date().toLocaleDateString()}.csv`;
  a.click();
}

function clearData() {
  if (confirm("Delete all attendance data?")) {
    localStorage.removeItem('attendance');
    scannedToday = [];
    loadTable();
  }
}