import { CheckCircle2, Users, Clock, MapPin, User, BookOpen, GraduationCap } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionHeader } from "../../components/SectionHeader";

const statusLabels = {
  present: "出勤",
  late: "迟到",
  leave: "请假",
  absent: "缺勤",
};

export function AttendancePanel({ schedule, classes, attendance, studentMap, onRecord }) {
  const [sessionId, setSessionId] = useState(schedule[0]?.id || "");
  const [studentId, setStudentId] = useState("");
  const [status, setStatus] = useState("present");

  const selectedSession = schedule.find((item) => item.id === Number(sessionId));
  const selectedClass = useMemo(() => {
    if (!selectedSession) return null;
    return classes.find((item) => item.id === selectedSession.class_id) || null;
  }, [classes, selectedSession]);
  const students = selectedClass?.students || [];
  const hasStudents = students.length > 0;

  const sessionAttendance = useMemo(() => {
    if (!selectedSession) return new Map();
    const map = new Map();
    attendance
      .filter((record) => record.session_id === selectedSession.id)
      .forEach((record) => map.set(record.student_id, record.status));
    return map;
  }, [attendance, selectedSession]);

  async function submit(event) {
    event.preventDefault();
    if (!sessionId || !studentId) return;
    if (!hasStudents) return;
    await onRecord({
      session_id: Number(sessionId),
      student_id: Number(studentId),
      status,
    });
    setStudentId("");
  }

  return (
    <section className="module">
      <div className="session-detail-card">
        <div className="session-detail-header">
          <BookOpen size={20} />
          <span>课次详情</span>
        </div>
        {selectedSession ? (
          <div className="session-detail-grid">
            <div className="session-detail-item">
              <BookOpen size={16} />
              <span className="session-detail-label">课程</span>
              <span className="session-detail-value">{selectedSession.course_title}</span>
            </div>
            <div className="session-detail-item">
              <GraduationCap size={16} />
              <span className="session-detail-label">班级</span>
              <span className="session-detail-value">{selectedSession.class_name}</span>
            </div>
            <div className="session-detail-item">
              <Clock size={16} />
              <span className="session-detail-label">日期</span>
              <span className="session-detail-value">{selectedSession.date}</span>
            </div>
            <div className="session-detail-item">
              <Clock size={16} />
              <span className="session-detail-label">时间</span>
              <span className="session-detail-value">{selectedSession.time}</span>
            </div>
            <div className="session-detail-item">
              <MapPin size={16} />
              <span className="session-detail-label">教室</span>
              <span className="session-detail-value">{selectedSession.room}</span>
            </div>
            <div className="session-detail-item">
              <User size={16} />
              <span className="session-detail-label">讲师</span>
              <span className="session-detail-value">{selectedSession.teacher}</span>
            </div>
          </div>
        ) : (
          <div className="session-detail-empty">暂未选择课次</div>
        )}
      </div>

      <div className="student-roster-card">
        <div className="student-roster-header">
          <Users size={20} />
          <span>班级学员名单</span>
          <span className="student-count">{students.length} 人</span>
        </div>
        {hasStudents ? (
          <div className="student-list">
            {students.map((student) => {
              const attStatus = sessionAttendance.get(student.id);
              return (
                <div key={student.id} className="student-list-item">
                  <div className="student-info">
                    <span className="student-name">{student.name}</span>
                    {student.phone && <span className="student-phone">{student.phone}</span>}
                  </div>
                  {attStatus ? (
                    <span className={`status-pill ${attStatus}`}>
                      {statusLabels[attStatus] || attStatus}
                    </span>
                  ) : (
                    <span className="status-pill pending">未考勤</span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="notice error">
            该班级暂无学员，请先前往「班级管理」补齐班级学员后再进行考勤。
          </div>
        )}
      </div>

      <form className="toolbar-panel" onSubmit={submit}>
        <label>
          课次
          <select value={sessionId} onChange={(event) => setSessionId(event.target.value)}>
            {schedule.map((item) => (
              <option key={item.id} value={item.id}>
                {item.date} · {item.class_name} · {item.course_title}
              </option>
            ))}
          </select>
        </label>
        <label>
          学员
          <select
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
            disabled={!hasStudents}
          >
            <option value="">选择学员</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          状态
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="primary-action"
          type="submit"
          disabled={!hasStudents || !studentId}
          title={!hasStudents ? "班级暂无学员，无法保存考勤" : ""}
        >
          <CheckCircle2 size={18} />
          保存考勤
        </button>
      </form>

      {!hasStudents && (
        <div className="notice error">
          提示：当前班级没有学员，无法保存考勤记录。请先在「班级管理」中添加学员。
        </div>
      )}

      <div className="table-panel">
        <SectionHeader eyebrow="Attendance" title="考勤记录" />
        <div className="responsive-table">
          <table>
            <thead>
              <tr>
                <th>课程</th>
                <th>学员</th>
                <th>班级</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((record) => {
                const session = schedule.find((item) => item.id === record.session_id);
                const student = studentMap.get(record.student_id);
                return (
                  <tr key={record.id}>
                    <td>{session?.course_title || "未知课程"}</td>
                    <td>{student?.name || "未知学员"}</td>
                    <td>{student?.className || session?.class_name || "-"}</td>
                    <td>
                      <span className={`status-pill ${record.status}`}>
                        {statusLabels[record.status] || record.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
