// =========================================================
// เก็บข้อมูลนัดฟุตบอลบน Firebase Firestore
// (ทุกคนที่เปิดเว็บนี้จะเห็นข้อมูลชุดเดียวกันแบบเรียลไทม์)
// =========================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

// ---------- 1. ตั้งค่า Firebase ----------
// TODO: แทนที่ค่าด้านล่างด้วยค่าจาก Firebase Console ของคุณเอง
// (Project settings > General > Your apps > SDK setup and configuration)
const firebaseConfig = {
  apiKey: "AIzaSyCM5RlslgptHrYuq-3HUSm3pl-LkrFSI94",
  authDomain: "footballstats2-fb3e0.firebaseapp.com",
  projectId: "footballstats2-fb3e0",
  storageBucket: "footballstats2-fb3e0.firebasestorage.app",
  messagingSenderId: "877456597987",
  appId: "1:877456597987:web:847d4464c0fabc44d336d6",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const matchesCol = collection(db, "matches");

// ---------- 2. อ้างอิง element ต่างๆ ในหน้า HTML ----------
const form = document.getElementById("matchForm");
const tableBody = document.getElementById("matchTableBody");
const summaryDiv = document.getElementById("summary");

// เก็บข้อมูลล่าสุดที่ sync มาจาก Firestore ไว้ใช้คำนวณสรุปสถิติ
let matches = [];

// ---------- 3. ฟังก์ชันวาดตารางใหม่ทั้งหมด ----------
function renderTable() {
  tableBody.innerHTML = ""; // ล้างตารางเก่าก่อน

  matches.forEach((match) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${match.date}</td>
      <td>${match.player}</td>
      <td>${match.team}</td>
      <td>${match.goals}</td>
      <td>${match.assists}</td>
      <td><button class="delete-btn" data-id="${match.id}">ลบ</button></td>
    `;
    tableBody.appendChild(row);
  });

  // ผูกปุ่มลบทีหลัง (ต้องทำหลังสร้างแถวเสร็จ)
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const id = e.target.dataset.id;
      await deleteDoc(doc(db, "matches", id)); // ลบที่ Firestore -> ทุกคนเห็นการลบทันที
    });
  });
}

// ---------- 4. ฟังก์ชันคำนวณสรุปสถิติ ----------
function renderSummary() {
  if (matches.length === 0) {
    summaryDiv.innerHTML = `<p style="margin:0; color: var(--text-faint);">ยังไม่มีข้อมูล — บันทึกนัดแรกด้านบนเพื่อเริ่มสรุปสถิติ</p>`;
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
    <div class="scoreboard">
      <div class="stat">
        <span class="value">${matches.length}</span>
        <span class="label">นัดที่บันทึก</span>
      </div>
      <div class="stat">
        <span class="value">${totalGoals}</span>
        <span class="label">ประตูรวม</span>
      </div>
      <div class="stat">
        <span class="value">${totalAssists}</span>
        <span class="label">แอสซิสต์รวม</span>
      </div>
      <div class="stat top-player">
        <span class="value">${topPlayer}</span>
        <span class="label">ทำประตูสูงสุด (${topGoals} ประตู)</span>
      </div>
    </div>
  `;
}

// ---------- 5. ฟังข้อมูลจาก Firestore แบบเรียลไทม์ ----------
// ทุกครั้งที่มีใครบันทึก/ลบข้อมูล ฟังก์ชันนี้จะทำงานอัตโนมัติ
// แล้ววาดตาราง + สรุปสถิติใหม่ให้ทุกคนที่เปิดหน้านี้อยู่
const matchesQuery = query(matchesCol, orderBy("date"));
onSnapshot(matchesQuery, (snapshot) => {
  matches = snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
  renderTable();
  renderSummary();
});

// ---------- 6. เมื่อกด submit ฟอร์ม ----------
form.addEventListener("submit", async (e) => {
  e.preventDefault(); // กันไม่ให้หน้าเว็บรีโหลด

  const newMatch = {
    date: document.getElementById("date").value,
    player: document.getElementById("player").value,
    team: document.getElementById("team").value,
    goals: Number(document.getElementById("goals").value),
    assists: Number(document.getElementById("assists").value),
  };

  await addDoc(matchesCol, newMatch); // ส่งขึ้น Firestore -> ทุกคนเห็นทันทีผ่าน onSnapshot ด้านบน

  form.reset(); // เคลียร์ฟอร์มให้กรอกนัดต่อไปได้
});