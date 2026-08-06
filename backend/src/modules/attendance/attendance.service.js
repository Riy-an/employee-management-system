const attendanceRepository = require("./attendance.repository");

/*
|--------------------------------------------------------------------------
| Clock In
|--------------------------------------------------------------------------
*/

const clockIn = async (userId) => {
  // Get Employee
  const employee = await attendanceRepository.getEmployeeByUserId(userId);

  if (!employee) {
    throw new Error("Employee not found.");
  }

  // Check Today's Attendance
  const attendance = await attendanceRepository.getTodayAttendance(
    employee.id
  );

  if (attendance) {
    throw new Error("You have already checked in today.");
  }

  return await attendanceRepository.clockIn(employee.id);
};

/*
|--------------------------------------------------------------------------
| Break In
|--------------------------------------------------------------------------
*/

const breakIn = async (userId) => {
  const employee = await attendanceRepository.getEmployeeByUserId(userId);

  if (!employee) {
    throw new Error("Employee not found.");
  }

  const attendance = await attendanceRepository.getTodayAttendance(
    employee.id
  );

  if (!attendance) {
    throw new Error("Please clock in first.");
  }

  if (attendance.breakIn) {
    throw new Error("Break has already started.");
  }

  return await attendanceRepository.breakIn(attendance.id);
};

/*
|--------------------------------------------------------------------------
| Break Out
|--------------------------------------------------------------------------
*/

const breakOut = async (userId) => {
  const employee = await attendanceRepository.getEmployeeByUserId(userId);

  if (!employee) {
    throw new Error("Employee not found.");
  }

  const attendance = await attendanceRepository.getTodayAttendance(
    employee.id
  );

  if (!attendance) {
    throw new Error("Please clock in first.");
  }

  if (!attendance.breakIn) {
    throw new Error("Break has not started.");
  }

  if (attendance.breakOut) {
    throw new Error("Break already ended.");
  }

  return await attendanceRepository.breakOut(attendance.id);
};

/*
|--------------------------------------------------------------------------
| Get Today's Attendance
|--------------------------------------------------------------------------
*/

const getTodayAttendance = async (userId) => {
  const employee = await attendanceRepository.getEmployeeByUserId(userId);

  if (!employee) {
    throw new Error("Employee not found.");
  }

  return await attendanceRepository.getTodayAttendance(employee.id);
};
/*
|--------------------------------------------------------------------------
| Clock Out
|--------------------------------------------------------------------------
*/

const clockOut = async (userId) => {
  const employee = await attendanceRepository.getEmployeeByUserId(userId);

  if (!employee) {
    throw new Error("Employee not found.");
  }

  const attendance = await attendanceRepository.getTodayAttendance(
    employee.id
  );

  if (!attendance) {
    throw new Error("Please clock in first.");
  }

  if (attendance.checkOut) {
    throw new Error("You have already checked out today.");
  }

  return await attendanceRepository.clockOut(attendance.id);
};

/*
|--------------------------------------------------------------------------
| Attendance History (Employee)
|--------------------------------------------------------------------------
*/

const getAttendanceHistory = async (userId, query) => {
  const employee = await attendanceRepository.getEmployeeByUserId(userId);

  if (!employee) {
    throw new Error("Employee not found.");
  }

  return await attendanceRepository.getAttendanceHistory(
    employee.id,
    query
  );
};

/*
|--------------------------------------------------------------------------
| Get All Attendance (Admin)
|--------------------------------------------------------------------------
*/

const getAllAttendance = async (query) => {
  return await attendanceRepository.getAllAttendance(query);
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  clockIn,

  breakIn,

  breakOut,

  clockOut,

  getTodayAttendance,

  getAttendanceHistory,

  getAllAttendance,
};