from flask import Blueprint, jsonify, request

from app.data.store import store


attendance_bp = Blueprint("attendance", __name__)


@attendance_bp.get("")
def list_attendance():
    return jsonify(store.attendance)


@attendance_bp.post("")
def record_attendance():
    payload = request.get_json() or {}
    session_id = int(payload.get("session_id", 0))
    student_id = int(payload.get("student_id", 0))

    session = next(
        (item for item in store.schedule if item["id"] == session_id),
        None,
    )
    if not session:
        return jsonify({"message": "Session not found"}), 404

    training_class = next(
        (item for item in store.classes if item["id"] == session["class_id"]),
        None,
    )
    if not training_class:
        return jsonify({"message": "Class not found"}), 404

    if len(training_class["students"]) == 0:
        return jsonify({"message": "班级暂无学员，请先补齐班级学员后再进行考勤"}), 400

    student = next(
        (item for item in training_class["students"] if item["id"] == student_id),
        None,
    )
    if not student:
        return jsonify({"message": "该学员不在此班级中"}), 400

    existing = next(
        (
            item
            for item in store.attendance
            if item["session_id"] == session_id
            and item["student_id"] == student_id
        ),
        None,
    )

    if existing:
        existing["status"] = payload.get("status", existing["status"])
        return jsonify(existing)

    record = {
        "id": store.next_id("attendance"),
        "session_id": session_id,
        "student_id": student_id,
        "status": payload.get("status", "present"),
    }
    store.attendance.append(record)
    return jsonify(record), 201
