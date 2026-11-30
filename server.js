
const fs = require("fs");
const path = require("path");
const readline = require("readline");

const dataFolder = path.join(__dirname, "data");
const filePath = path.join(dataFolder, "students.json");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Get input from terminal
function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

// Create data folder and JSON file
function initializeFile() {
  if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder, { recursive: true });
  }

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]", "utf8");
  }
}

// Read student records
function readStudents() {
  const data = fs.readFileSync(filePath, "utf8");
  return JSON.parse(data || "[]");
}

// Save student records
function saveStudents(students) {
  fs.writeFileSync(
    filePath,
    JSON.stringify(students, null, 2),
    "utf8"
  );
}

// Validate email
function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate phone
function validPhone(phone) {
  return /^\d{10}$/.test(phone);
}

// Validate age
function validAge(age) {
  return Number.isInteger(Number(age)) && Number(age) > 0;
}

// Add student
async function addStudent() {
  const students = readStudents();

  const id = await ask("Enter Student ID: ");
  const name = await ask("Enter Name: ");
  const age = await ask("Enter Age: ");
  const department = await ask("Enter Department: ");
  const email = await ask("Enter Email: ");
  const phone = await ask("Enter Phone: ");

  if (!id || !name || !age || !department || !email || !phone) {
    console.log("All fields are required!");
    return;
  }

  const duplicate = students.some(
    (student) => String(student.id).toLowerCase() === id.toLowerCase()
  );

  if (duplicate) {
    console.log("Student ID already exists!");
    return;
  }

  if (!validAge(age)) {
    console.log("Age must be a positive number!");
    return;
  }

  if (!validEmail(email)) {
    console.log("Invalid email address!");
    return;
  }

  if (!validPhone(phone)) {
    console.log("Phone must contain 10  digits!");
    return;
  }

  const student = {
    id,
    name,
    age: Number(age),
    department,
    email,
    phone
  };

  students.push(student);
  saveStudents(students);

  console.log("Student added successfully!");
}

// View all students
function viewStudents() {
  const students = readStudents();

  if (students.length === 0) {
    console.log("No student records found!");
    return;
  }

  console.table(students);
  console.log("Total Students:", students.length);
}

// Search student
async function searchStudent() {
  const students = readStudents();
  const id = await ask("Enter Student ID to search: ");

  const student = students.find(
    (student) => String(student.id).toLowerCase() === id.toLowerCase()
  );

  if (student) {
    console.table([student]);
  } else {
    console.log("Student not found!");
  }
}

// Update student
async function updateStudent() {
  const students = readStudents();
  const id = await ask("Enter Student ID to update: ");

  const student = students.find(
    (student) => String(student.id).toLowerCase() === id.toLowerCase()
  );

  if (!student) {
    console.log("Student not found!");
    return;
  }

  console.log("Press Enter to keep the old value.");

  const name = await ask(`Name (${student.name}): `);
  const age = await ask(`Age (${student.age}): `);
  const department = await ask(`Department (${student.department}): `);
  const email = await ask(`Email (${student.email}): `);
  const phone = await ask(`Phone (${student.phone}): `);

  if (age && !validAge(age)) {
    console.log("Invalid age! Update cancelled.");
    return;
  }

  if (email && !validEmail(email)) {
    console.log("Invalid email! Update cancelled.");
    return;
  }

  if (phone && !validPhone(phone)) {
    console.log("Invalid phone! Update cancelled.");
    return;
  }

  if (name) student.name = name;
  if (age) student.age = Number(age);
  if (department) student.department = department;
  if (email) student.email = email;
  if (phone) student.phone = phone;

  saveStudents(students);

  console.log("Student updated successfully!");
}

// Delete student
async function deleteStudent() {
  const students = readStudents();
  const id = await ask("Enter Student ID to delete: ");

  const index = students.findIndex(
    (student) => String(student.id).toLowerCase() === id.toLowerCase()
  );

  if (index === -1) {
    console.log("Student not found!");
    return;
  }

  const confirmation = await ask(
    `Delete ${students[index].name}? (yes/no): `
  );

  if (confirmation.toLowerCase() !== "yes") {
    console.log("Deletion cancelled!");
    return;
  }

  students.splice(index, 1);
  saveStudents(students);

  console.log("Student deleted successfully!");
}

// Main menu
async function main() {
  initializeFile();

  console.log("\nSTUDENT RECORD MANAGEMENT SYSTEM");

  let running = true;

  while (running) {
    console.log("\n1. Add Student");
    console.log("2. View All Students");
    console.log("3. Search Student");
    console.log("4. Update Student");
    console.log("5. Delete Student");
    console.log("6. Exit");

    const choice = await ask("Enter your choice: ");

    try {
      switch (choice) {
        case "1":
          await addStudent();
          break;

        case "2":
          viewStudents();
          break;

        case "3":
          await searchStudent();
          break;

        case "4":
          await updateStudent();
          break;

        case "5":
          await deleteStudent();
          break;

        case "6":
          running = false;
          console.log("Thank you!");
          break;

        default:
          console.log("Invalid choice! Enter 1 to 6.");
      }
    } catch (error) {
      console.log("Error:", error.message);
    }
  }

  rl.close();
}

main();
