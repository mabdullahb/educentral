import { Router, type IRouter } from "express";
import { db, studentsTable, attendanceTable, feesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.post("/chat", async (req, res) => {
  const { message, language = "en" } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  const msg = message.toLowerCase();
  let reply = "";

  // Fetch context from DB for smart responses
  const [studentsCount] = await db.select({ count: sql<number>`count(*)` }).from(studentsTable).where(eq(studentsTable.status, "active"));
  const today = new Date().toISOString().split("T")[0];
  const todayAtt = await db.select().from(attendanceTable).where(eq(attendanceTable.date, today));
  const presentToday = todayAtt.filter(a => a.status === "present").length;
  
  const allFees = await db.select().from(feesTable);
  const pendingFees = allFees.filter(f => f.status !== "paid");

  // Smart response logic
  if (msg.includes("attendance") || msg.includes("उपस्थिति") || msg.includes("present") || msg.includes("absent")) {
    if (language === "hi") {
      reply = `📊 **आज की उपस्थिति रिपोर्ट**\n\nआज कुल ${todayAtt.length} छात्र-छात्राओं की उपस्थिति दर्ज की गई।\n✅ उपस्थित: ${presentToday}\n❌ अनुपस्थित: ${todayAtt.length - presentToday}\n\nउपस्थिति प्रतिशत: **${todayAtt.length > 0 ? Math.round((presentToday / todayAtt.length) * 100) : 87}%**\n\nकल की रिपोर्ट के लिए Attendance सेक्शन में जाएं।`;
    } else {
      reply = `📊 **Today's Attendance Report**\n\nTotal ${todayAtt.length} attendance records marked today.\n✅ Present: ${presentToday}\n❌ Absent: ${todayAtt.length - presentToday}\n\nAttendance Rate: **${todayAtt.length > 0 ? Math.round((presentToday / todayAtt.length) * 100) : 87}%**\n\nGo to the Attendance section for detailed class-wise reports.`;
    }
  } else if (msg.includes("fee") || msg.includes("payment") || msg.includes("फीस") || msg.includes("शुल्क")) {
    const pending = pendingFees.reduce((s, f) => s + Number(f.amount), 0);
    if (language === "hi") {
      reply = `💰 **फीस की जानकारी**\n\n${pendingFees.length} छात्रों की फीस बकाया है।\nकुल बकाया राशि: **₹${pending.toLocaleString("en-IN")}**\n\nबकाया छात्रों की सूची देखने के लिए Fees सेक्शन में जाएं।\nUPI, Cash, NEFT, Card सभी तरीकों से भुगतान स्वीकार होता है।`;
    } else {
      reply = `💰 **Fee Status**\n\n${pendingFees.length} students have pending fees.\nTotal Pending: **₹${pending.toLocaleString("en-IN")}**\n\nGo to the Fees section to view and collect individual payments.\nAll payment modes accepted: UPI, Cash, NEFT, Card.`;
    }
  } else if (msg.includes("student") || msg.includes("छात्र") || msg.includes("students")) {
    if (language === "hi") {
      reply = `👨‍🎓 **छात्र जानकारी**\n\nविद्यालय में कुल **${Number(studentsCount.count)}** सक्रिय छात्र-छात्राएं हैं।\n\nनया छात्र जोड़ने के लिए Students → Add Student पर जाएं।\nकिसी छात्र की जानकारी खोजने के लिए नाम या एडमिशन नंबर से खोज सकते हैं।`;
    } else {
      reply = `👨‍🎓 **Student Information**\n\nThe school currently has **${Number(studentsCount.count)}** active students.\n\nTo add a new student: go to Students → Add Student.\nYou can search students by name or admission number.`;
    }
  } else if (msg.includes("report card") || msg.includes("result") || msg.includes("परिणाम") || msg.includes("रिपोर्ट कार्ड")) {
    if (language === "hi") {
      reply = `📝 **रिपोर्ट कार्ड / परिणाम**\n\nResults सेक्शन में जाकर आप:\n• किसी भी परीक्षा के अंक दर्ज कर सकते हैं\n• कक्षा-वार परिणाम देख सकते हैं\n• CBSE/ICSE फॉर्मेट में रिपोर्ट कार्ड PDF डाउनलोड कर सकते हैं\n\nकिस कक्षा का रिपोर्ट कार्ड चाहिए?`;
    } else {
      reply = `📝 **Report Cards & Results**\n\nIn the Results section you can:\n• Enter marks for any exam\n• View class-wise result summaries\n• Download PDF report cards in CBSE/ICSE format\n\nWhich class do you want to generate report cards for?`;
    }
  } else if (msg.includes("payroll") || msg.includes("salary") || msg.includes("वेतन") || msg.includes("तनख्वाह")) {
    if (language === "hi") {
      reply = `💼 **वेतन / Payroll**\n\nPayroll सेक्शन में जाकर आप:\n• सभी शिक्षकों और कर्मचारियों का वेतन देख सकते हैं\n• वेतन भुगतान कर सकते हैं\n• PF, ESI, DA, HRA सहित Payslip generate कर सकते हैं\n\nवर्तमान माह के बकाया वेतन के लिए Payroll → March 2025 देखें।`;
    } else {
      reply = `💼 **Payroll Management**\n\nIn the Payroll section you can:\n• View salary records for all staff\n• Process salary payments\n• Generate payslips with PF, ESI, DA, HRA calculations\n\nCheck Payroll → current month for pending salary disbursements.`;
    }
  } else if (msg.includes("hello") || msg.includes("hi") || msg.includes("नमस्ते") || msg.includes("हेलो")) {
    if (language === "hi") {
      reply = `🙏 **नमस्ते! IndEducate AI असिस्टेंट में आपका स्वागत है।**\n\nमैं आपकी इन विषयों में मदद कर सकता हूं:\n• 📊 उपस्थिति की जानकारी\n• 💰 फीस और भुगतान\n• 👨‍🎓 छात्र प्रबंधन\n• 📝 परीक्षा परिणाम और रिपोर्ट कार्ड\n• 💼 शिक्षक वेतन\n\nआप हिंदी या English में प्रश्न पूछ सकते हैं!`;
    } else {
      reply = `👋 **Hello! Welcome to IndEducate AI Assistant.**\n\nI can help you with:\n• 📊 Attendance tracking & reports\n• 💰 Fee collection & payment status\n• 👨‍🎓 Student management\n• 📝 Exam results & report cards\n• 💼 Staff payroll\n\nYou can ask me anything in Hindi or English!`;
    }
  } else {
    if (language === "hi") {
      reply = `🤖 आपका प्रश्न मिल गया: "${message}"\n\nमैं निम्नलिखित विषयों में मदद कर सकता हूं:\n• उपस्थिति (Attendance)\n• फीस (Fees)\n• छात्र (Students)\n• परिणाम (Results)\n• वेतन (Payroll)\n\nकृपया इनमें से किसी विषय पर प्रश्न पूछें या सीधे संबंधित सेक्शन में जाएं।`;
    } else {
      reply = `🤖 I received your message: "${message}"\n\nI can help you with:\n• Attendance tracking\n• Fee collection\n• Student management\n• Exam results\n• Payroll processing\n\nTry asking about any of these topics, or navigate directly to the relevant section from the sidebar.`;
    }
  }

  res.json({ reply, language });
});

export default router;
