import { db, usersTable, classesTable, studentsTable, attendanceTable, feesTable, resultsTable, payrollTable } from "@workspace/db";

async function seed() {
  console.log("🌱 Seeding demo data for IndEducate...");

  // Classes
  const classes = await db.insert(classesTable).values([
    { name: "Class 1", section: "A", grade: 1, classTeacher: "Mrs. Sunita Verma", board: "CBSE" },
    { name: "Class 1", section: "B", grade: 1, classTeacher: "Mrs. Meera Sharma", board: "CBSE" },
    { name: "Class 2", section: "A", grade: 2, classTeacher: "Mr. Rohit Gupta", board: "CBSE" },
    { name: "Class 3", section: "A", grade: 3, classTeacher: "Mrs. Priya Singh", board: "CBSE" },
    { name: "Class 4", section: "A", grade: 4, classTeacher: "Mr. Ajay Kumar", board: "CBSE" },
    { name: "Class 5", section: "A", grade: 5, classTeacher: "Mrs. Kavita Yadav", board: "CBSE" },
    { name: "Class 5", section: "B", grade: 5, classTeacher: "Mr. Suresh Patel", board: "CBSE" },
    { name: "Class 6", section: "A", grade: 6, classTeacher: "Mrs. Rekha Mishra", board: "CBSE" },
    { name: "Class 7", section: "A", grade: 7, classTeacher: "Mr. Vivek Sharma", board: "CBSE" },
    { name: "Class 7", section: "B", grade: 7, classTeacher: "Mrs. Anita Joshi", board: "CBSE" },
    { name: "Class 8", section: "A", grade: 8, classTeacher: "Mr. Rajesh Tiwari", board: "CBSE" },
    { name: "Class 9", section: "A", grade: 9, classTeacher: "Mrs. Deepa Nair", board: "CBSE" },
    { name: "Class 10", section: "A", grade: 10, classTeacher: "Mr. Santosh Reddy", board: "CBSE" },
    { name: "Class 11", section: "Science", grade: 11, classTeacher: "Dr. Amit Bhatt", board: "CBSE" },
    { name: "Class 12", section: "Science", grade: 12, classTeacher: "Dr. Pooja Agarwal", board: "CBSE" },
  ]).returning();
  console.log(`✅ Created ${classes.length} classes`);

  // Students (30 students across classes)
  const studentData = [
    { admissionNo: "GVV001", name: "Arjun Sharma", gender: "male", classId: classes[8]!.id, parentName: "Vikram Sharma", parentPhone: "9811234567", parentEmail: "vikram.sharma@gmail.com", bloodGroup: "B+", admissionDate: "2020-04-01" },
    { admissionNo: "GVV002", name: "Priya Singh", gender: "female", classId: classes[8]!.id, parentName: "Rajendra Singh", parentPhone: "9822345678", parentEmail: "rajendra.singh@gmail.com", bloodGroup: "O+", admissionDate: "2020-04-01" },
    { admissionNo: "GVV003", name: "Rahul Gupta", gender: "male", classId: classes[8]!.id, parentName: "Sunil Gupta", parentPhone: "9833456789", parentEmail: "sunil.gupta@gmail.com", bloodGroup: "A+", admissionDate: "2021-04-01" },
    { admissionNo: "GVV004", name: "Kavya Patel", gender: "female", classId: classes[9]!.id, parentName: "Dinesh Patel", parentPhone: "9844567890", parentEmail: "dinesh.patel@gmail.com", bloodGroup: "AB+", admissionDate: "2021-04-01" },
    { admissionNo: "GVV005", name: "Aditya Kumar", gender: "male", classId: classes[9]!.id, parentName: "Mukesh Kumar", parentPhone: "9855678901", parentEmail: "mukesh.kumar@gmail.com", bloodGroup: "B-", admissionDate: "2022-04-01" },
    { admissionNo: "GVV006", name: "Sneha Yadav", gender: "female", classId: classes[10]!.id, parentName: "Ramesh Yadav", parentPhone: "9866789012", parentEmail: "ramesh.yadav@gmail.com", bloodGroup: "O-", admissionDate: "2022-04-01" },
    { admissionNo: "GVV007", name: "Vikrant Mishra", gender: "male", classId: classes[10]!.id, parentName: "Harish Mishra", parentPhone: "9877890123", parentEmail: "harish.mishra@gmail.com", bloodGroup: "A-", admissionDate: "2019-04-01" },
    { admissionNo: "GVV008", name: "Ananya Reddy", gender: "female", classId: classes[11]!.id, parentName: "Srinivas Reddy", parentPhone: "9888901234", parentEmail: "srinivas.reddy@gmail.com", bloodGroup: "B+", admissionDate: "2020-04-01" },
    { admissionNo: "GVV009", name: "Rohit Verma", gender: "male", classId: classes[11]!.id, parentName: "Anil Verma", parentPhone: "9899012345", parentEmail: "anil.verma@gmail.com", bloodGroup: "O+", admissionDate: "2020-04-01" },
    { admissionNo: "GVV010", name: "Pooja Jain", gender: "female", classId: classes[12]!.id, parentName: "Suresh Jain", parentPhone: "9810123456", parentEmail: "suresh.jain@gmail.com", bloodGroup: "A+", admissionDate: "2021-04-01" },
    { admissionNo: "GVV011", name: "Karan Mehta", gender: "male", classId: classes[12]!.id, parentName: "Naresh Mehta", parentPhone: "9821234567", parentEmail: "naresh.mehta@gmail.com", bloodGroup: "AB-", admissionDate: "2021-04-01" },
    { admissionNo: "GVV012", name: "Divya Nair", gender: "female", classId: classes[13]!.id, parentName: "Sudhir Nair", parentPhone: "9832345678", parentEmail: "sudhir.nair@gmail.com", bloodGroup: "B+", admissionDate: "2022-04-01" },
    { admissionNo: "GVV013", name: "Amit Tiwari", gender: "male", classId: classes[13]!.id, parentName: "Shiv Tiwari", parentPhone: "9843456789", parentEmail: "shiv.tiwari@gmail.com", bloodGroup: "O+", admissionDate: "2018-04-01" },
    { admissionNo: "GVV014", name: "Nisha Bhatt", gender: "female", classId: classes[14]!.id, parentName: "Ajay Bhatt", parentPhone: "9854567890", parentEmail: "ajay.bhatt@gmail.com", bloodGroup: "A-", admissionDate: "2017-04-01" },
    { admissionNo: "GVV015", name: "Sanjay Agarwal", gender: "male", classId: classes[14]!.id, parentName: "Vinod Agarwal", parentPhone: "9865678901", parentEmail: "vinod.agarwal@gmail.com", bloodGroup: "B-", admissionDate: "2017-04-01" },
    { admissionNo: "GVV016", name: "Riya Kapoor", gender: "female", classId: classes[4]!.id, parentName: "Rajiv Kapoor", parentPhone: "9876789012", parentEmail: "rajiv.kapoor@gmail.com", bloodGroup: "O+", admissionDate: "2023-04-01" },
    { admissionNo: "GVV017", name: "Dev Chauhan", gender: "male", classId: classes[4]!.id, parentName: "Umesh Chauhan", parentPhone: "9887890123", parentEmail: "umesh.chauhan@gmail.com", bloodGroup: "AB+", admissionDate: "2023-04-01" },
    { admissionNo: "GVV018", name: "Meera Pandey", gender: "female", classId: classes[5]!.id, parentName: "Girish Pandey", parentPhone: "9898901234", parentEmail: "girish.pandey@gmail.com", bloodGroup: "B+", admissionDate: "2022-04-01" },
    { admissionNo: "GVV019", name: "Harsh Singh", gender: "male", classId: classes[5]!.id, parentName: "Devendra Singh", parentPhone: "9809012345", parentEmail: "devendra.singh@gmail.com", bloodGroup: "O-", admissionDate: "2022-04-01" },
    { admissionNo: "GVV020", name: "Kritika Joshi", gender: "female", classId: classes[6]!.id, parentName: "Manoj Joshi", parentPhone: "9830123456", parentEmail: "manoj.joshi@gmail.com", bloodGroup: "A+", admissionDate: "2022-04-01" },
  ];

  const students = await db.insert(studentsTable).values(studentData).returning();
  console.log(`✅ Created ${students.length} students`);

  // Attendance for last 7 days
  const today = new Date();
  const statuses = ["present", "present", "present", "present", "absent", "present", "late"] as const;

  for (let d = 6; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    if (date.getDay() === 0 || date.getDay() === 6) continue; // Skip weekends
    const dateStr = date.toISOString().split("T")[0]!;

    const attRecords = students.slice(0, 15).map((student, i) => ({
      studentId: student.id,
      classId: student.classId,
      date: dateStr,
      status: statuses[i % statuses.length] as string,
    }));

    await db.insert(attendanceTable).values(attRecords);
  }
  console.log("✅ Created attendance records");

  // Fee records
  const feeTypes = ["Tuition Fee", "Transport Fee", "Activity Fee", "Lab Fee", "Library Fee"];
  const feeAmounts: Record<string, number> = {
    "Tuition Fee": 8500,
    "Transport Fee": 2500,
    "Activity Fee": 1500,
    "Lab Fee": 1000,
    "Library Fee": 500,
  };

  const feeRecords = [];
  for (const student of students.slice(0, 15)) {
    for (const feeType of feeTypes.slice(0, 3)) {
      const status = Math.random() > 0.35 ? "paid" : "pending";
      const dueDate = new Date();
      dueDate.setDate(1);
      const dueDateStr = dueDate.toISOString().split("T")[0]!;
      
      feeRecords.push({
        studentId: student.id,
        feeType,
        amount: String(feeAmounts[feeType] || 5000),
        dueDate: dueDateStr,
        status,
        paidDate: status === "paid" ? new Date(Date.now() - Math.random() * 10 * 86400000).toISOString().split("T")[0] : null,
        paymentMethod: status === "paid" ? (Math.random() > 0.5 ? "upi" : "cash") : null,
        receiptNo: status === "paid" ? `RCP${Math.floor(Math.random() * 900000 + 100000)}` : null,
      });
    }
  }
  await db.insert(feesTable).values(feeRecords);
  console.log(`✅ Created ${feeRecords.length} fee records`);

  // Results - Mid-term exam
  const subjects = ["Mathematics", "Science", "English", "Hindi", "Social Studies"];
  const resultRecords = [];
  for (const student of students.slice(0, 12)) {
    for (const subject of subjects) {
      const maxMarks = 100;
      const marksObtained = Math.floor(Math.random() * 40 + 55); // 55-95
      resultRecords.push({
        studentId: student.id,
        exam: "Mid-Term Examination",
        subject,
        maxMarks,
        marksObtained: String(marksObtained),
        remarks: marksObtained >= 75 ? "Excellent performance" : marksObtained >= 60 ? "Good performance" : "Needs improvement",
      });
    }
  }
  await db.insert(resultsTable).values(resultRecords);
  console.log(`✅ Created ${resultRecords.length} result records`);

  // Payroll
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const staffData = [
    { staffName: "Mrs. Sunita Verma", designation: "Primary Teacher", department: "Teaching", basicSalary: 35000, hra: 8750, da: 5250, pf: 4200, esi: 700 },
    { staffName: "Mr. Rohit Gupta", designation: "Senior Teacher", department: "Teaching", basicSalary: 42000, hra: 10500, da: 6300, pf: 5040, esi: 840 },
    { staffName: "Mrs. Priya Singh", designation: "Primary Teacher", department: "Teaching", basicSalary: 32000, hra: 8000, da: 4800, pf: 3840, esi: 640 },
    { staffName: "Mr. Ajay Kumar", designation: "TGT Mathematics", department: "Teaching", basicSalary: 45000, hra: 11250, da: 6750, pf: 5400, esi: 900 },
    { staffName: "Mrs. Kavita Yadav", designation: "TGT Science", department: "Teaching", basicSalary: 44000, hra: 11000, da: 6600, pf: 5280, esi: 880 },
    { staffName: "Mr. Vivek Sharma", designation: "PGT Physics", department: "Teaching", basicSalary: 52000, hra: 13000, da: 7800, pf: 6240, esi: 1040 },
    { staffName: "Mrs. Anita Joshi", designation: "PGT Chemistry", department: "Teaching", basicSalary: 50000, hra: 12500, da: 7500, pf: 6000, esi: 1000 },
    { staffName: "Dr. Amit Bhatt", designation: "Vice Principal", department: "Administration", basicSalary: 72000, hra: 18000, da: 10800, pf: 8640, esi: 1440 },
    { staffName: "Dr. Pooja Agarwal", designation: "Principal", department: "Administration", basicSalary: 95000, hra: 23750, da: 14250, pf: 11400, esi: 1900 },
    { staffName: "Mr. Santosh Reddy", designation: "Computer Teacher", department: "Teaching", basicSalary: 38000, hra: 9500, da: 5700, pf: 4560, esi: 760 },
    { staffName: "Mrs. Rekha Mishra", designation: "TGT English", department: "Teaching", basicSalary: 43000, hra: 10750, da: 6450, pf: 5160, esi: 860 },
    { staffName: "Mr. Suresh Patel", designation: "Sports Teacher", department: "Physical Education", basicSalary: 35000, hra: 8750, da: 5250, pf: 4200, esi: 700 },
    { staffName: "Mrs. Deepa Nair", designation: "TGT Hindi", department: "Teaching", basicSalary: 41000, hra: 10250, da: 6150, pf: 4920, esi: 820 },
    { staffName: "Mr. Rajesh Tiwari", designation: "TGT Social Studies", department: "Teaching", basicSalary: 40000, hra: 10000, da: 6000, pf: 4800, esi: 800 },
    { staffName: "Mrs. Meera Sharma", designation: "Art Teacher", department: "Teaching", basicSalary: 33000, hra: 8250, da: 4950, pf: 3960, esi: 660 },
  ];

  const payrollRecords = staffData.map((staff, i) => {
    const deductions = staff.pf + staff.esi;
    const netSalary = staff.basicSalary + staff.hra + staff.da - deductions;
    return {
      ...staff,
      basicSalary: String(staff.basicSalary),
      hra: String(staff.hra),
      da: String(staff.da),
      pf: String(staff.pf),
      esi: String(staff.esi),
      deductions: String(deductions),
      netSalary: String(netSalary),
      month,
      year,
      status: i < 8 ? "paid" : "pending",
      paidDate: i < 8 ? new Date(Date.now() - Math.random() * 5 * 86400000).toISOString().split("T")[0] : null,
    };
  });

  await db.insert(payrollTable).values(payrollRecords);
  console.log(`✅ Created ${payrollRecords.length} payroll records`);

  console.log("\n🎉 Seed complete! Demo credentials: admin / admin123");
  console.log("School: Guru Vishwamitra Vidyalaya, Noida");
}

seed().catch(console.error).finally(() => process.exit(0));
