import { getDb } from "../database/postgres.mjs";

export async function getAttendanceContext(user) {
  const db = await getDb();
  const isStudent = (user.roles || []).includes("student");

  const attendance = await db
    .collection("attendance")
    .find(isStudent ? { student_id: user.id } : {})
    .toArray();

  const students = await db
    .collection("students")
    .find(isStudent ? { id: user.id } : {})
    .toArray();

  if (attendance.length === 0) {
    return `
No attendance records are available.
`;
  }

  const attendanceMap = new Map();

  for (const record of attendance) {
    if (!attendanceMap.has(record.student_id)) {
      attendanceMap.set(record.student_id, {
        present: 0,
        total: 0,
      });
    }

    const stats = attendanceMap.get(record.student_id);

    stats.total++;

    if (
      record.status.toLowerCase() ===
      "present"
    ) {
      stats.present++;
    }
  }

  let context = `
Current Attendance Summary

`;

  for (const student of students) {
    const stats =
      attendanceMap.get(student.id);

    if (!stats) continue;

    const percentage = (
      (stats.present / stats.total) *
      100
    ).toFixed(1);

    context += `
Name : ${student.full_name}

Student ID : ${student.student_id}

Attendance : ${percentage}%

Present : ${stats.present}

Total Classes : ${stats.total}

`;
  }

  return context;
}