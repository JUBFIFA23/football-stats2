// ---------- 1. เก็บข้อมูลไว้ใน array ----------
// โหลดข้อมูลเก่าจาก localStorage ถ้ามี ไม่งั้นเริ่มจาก array ว่าง
let matches = JSON.parse(localStorage.getItem("matches")) || [];

// ---------- 2. อ้างอิง element ต่างๆ ในหน้า HTML ----------
const form = document.getElementById("matchForm");
const tableBody = document.getElementById("matchTableBody");
const summaryDiv = document.getElementById("summary");

// ---------- 3. ฟังก์ชันบันทึกข้อมูลลง localStorage ----------
function saveMatches() {
  localStorage.setItem("matches", JSON.stringify(matches));
}

// ---------- 4. ฟังก์ชันวาดตารางใหม่ทั้งหมด ----------
function renderTable() {
  tableBody.innerHTML = ""; // ล้างตารางเก่าก่อน

  // วนลูปข้อมูลทุกนัด แล้วสร้างแถวตาราง
  matches.forEach((match, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${match.date}</td>
      <td>${match.player}</td>
      <td>${match.team}</td>
      <td>${match.goals}</td>
      <td>${match.assists}</td>
      <td><button class="delete-btn" data-index="${index}">ลบ</button></td>
    `;
    tableBody.appendChild(row);
  });

  // ผูกปุ่มลบทีหลัง (ต้องทำหลังสร้างแถวเสร็จ)
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const i = Number(e.target.dataset.index);
      matches.splice(i, 1); // เอาแถวนั้นออกจาก array
      saveMatches();
      renderTable();
      renderSummary();
    });
  });
}

// ---------- 5. ฟังก์ชันคำนวณสรุปสถิติ ----------
function renderSummary() {
  if (matches.length === 0) {
    summaryDiv.innerText = "ยังไม่มีข้อมูล";
    return;
  }

  // รวมประตูและแอสซิสต์ทั้งหมด
  let totalGoals = 0;
  let totalAssists = 0;
  for (const m of matches) {
    totalGoals += m.goals;
    totalAssists += m.assists;
  }

  // หาผู้เล่นที่ทำประตูรวมมากที่สุด
  const goalsByPlayer = {};
  for (const m of matches) {
    goalsByPlayer[m.player] = (goalsByPlayer[m.player] || 0) + m.goals;
  }

  let topPlayer = "";
  let topGoals = -1;
  for (const player in goalsByPlayer) {
    if (goalsByPlayer[player] > topGoals) {
      topGoals = goalsByPlayer[player];
      topPlayer = player;
    }
  }

  summaryDiv.innerHTML = `
    จำนวนนัดที่บันทึก: ${matches.length}<br>
    ประตูรวมทั้งหมด: ${totalGoals}<br>
    แอสซิสต์รวมทั้งหมด: ${totalAssists}<br>
    ผู้เล่นที่ทำประตูรวมมากที่สุด: ${topPlayer} (${topGoals} ประตู)
  `;
}

// ---------- 6. เมื่อกด submit ฟอร์ม ----------
form.addEventListener("submit", (e) => {
  e.preventDefault(); // กันไม่ให้หน้าเว็บรีโหลด

  // สร้าง object เก็บข้อมูล 1 นัด จากค่าที่กรอกในฟอร์ม
  const newMatch = {
    date: document.getElementById("date").value,
    player: document.getElementById("player").value,
    team: document.getElementById("team").value,
    goals: Number(document.getElementById("goals").value),
    assists: Number(document.getElementById("assists").value),
  };

  matches.push(newMatch); // เพิ่มเข้า array
  saveMatches();          // บันทึกลง localStorage
  renderTable();           // วาดตารางใหม่
  renderSummary();         // คำนวณสรุปใหม่

  form.reset(); // เคลียร์ฟอร์มให้กรอกนัดต่อไปได้
});

// ---------- 7. แสดงข้อมูลตอนเปิดหน้าเว็บครั้งแรก ----------
renderTable();
renderSummary();