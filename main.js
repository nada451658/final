// ===== الخطوة 2: كلاس Student مع الحقول الخاصة وحارس الأمان =====
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // دالة مساعدة تتحقق من أن القيمة رقم بين 0 و 100 (وليست فارغة)
  static #validate(value, label) {
    if (value === "" || value === null || value === undefined || isNaN(Number(value))) {
      throw new Error(`حقل ${label} فارغ أو غير صالح. أدخل رقماً.`);
    }
    const num = Number(value);
    if (num < 0 || num > 100) {
      throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب مطلوب ولا يمكن تركه فارغاً.");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = Student.#validate(value, "درجة المادة الأولى"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = Student.#validate(value, "درجة المادة الثانية"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = Student.#validate(value, "درجة المادة الثالثة"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = Student.#validate(value, "نسبة الحضور"); }

  // متوسط الدرجات الثلاث
  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// ===== الخطوة 3: الإمساك بعناصر الشاشة =====
const studentsList = [];

const nameInput = document.getElementById("nameInput");
const grade1Input = document.getElementById("grade1Input");
const grade2Input = document.getElementById("grade2Input");
const grade3Input = document.getElementById("grade3Input");
const attendanceInput = document.getElementById("attendanceInput");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

// يحمي الصفحة إذا كتب المستخدم رموز HTML داخل الاسم
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderStudents() {
  studentsBox.innerHTML = studentsList
    .map((s) => `<div class="student-row"><span>${escapeHTML(s.name)}</span><span>${s.average.toFixed(2)}</span></div>`)
    .join("");
}

addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    errorBox.textContent = "";
    renderStudents();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
  } catch (error) {
    errorBox.textContent = error.message;
  }
};

// ===== الخطوة 4: لجنة الرأفة =====
mercyBtn.onclick = function () {
  // Filter: المتوسط من 40 إلى أقل من 50 (حتى لا يسقط من يقع متوسطه مثل 49.67)
  const struggling = studentsList.filter((s) => s.average >= 40 && s.average < 50);

  // Map: إضافة 5 درجات رأفة
  const afterMercy = struggling.map((s) => ({ name: s.name, newAverage: s.average + 5 }));

  // Reduce: مجموع المتوسطات الجديدة، ثم القسمة مع منع القسمة على صفر
  const total = afterMercy.reduce((sum, s) => sum + s.newAverage, 0);
  const overall = afterMercy.length > 0 ? total / afterMercy.length : 0;

  if (afterMercy.length === 0) {
    reportBox.innerHTML = `<p class="empty-note">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49).</p>`;
    return;
  }

  reportBox.innerHTML = `
    <p>عدد الطلاب المتعثرين: <strong>${afterMercy.length}</strong></p>
    <p class="mb-1">الأسماء:</p>
    <ul>
      ${afterMercy.map((s) => `<li>${escapeHTML(s.name)} — ${s.newAverage.toFixed(2)}</li>`).join("")}
    </ul>
    <p class="mb-0">المتوسط العام بعد الرأفة: <strong>${overall.toFixed(2)}</strong></p>
  `;
};
