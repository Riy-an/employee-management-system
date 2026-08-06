const attendanceService = require("./attendance.service");
const attendanceRepository = require("./attendance.repository");

/*
|--------------------------------------------------------------------------
| Clock In
|--------------------------------------------------------------------------
*/

const clockIn = async (req, res) => {
  try {
    const attendance = await attendanceService.clockIn(req.user.id);

    return res.status(201).json({
      success: true,
      message: "Clock in successful.",
      data: attendanceRepository.buildAttendanceResponse(attendance),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Break In
|--------------------------------------------------------------------------
*/

const breakIn = async (req, res) => {
  try {
    const attendance = await attendanceService.breakIn(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Break started successfully.",
      data: attendanceRepository.buildAttendanceResponse(attendance),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Break Out
|--------------------------------------------------------------------------
*/

const breakOut = async (req, res) => {
  try {
    const attendance = await attendanceService.breakOut(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Break ended successfully.",
      data: attendanceRepository.buildAttendanceResponse(attendance),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Clock Out
|--------------------------------------------------------------------------
*/

const clockOut = async (req, res) => {
  try {
    const attendance = await attendanceService.clockOut(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Clock out successful.",
      data: attendanceRepository.buildAttendanceResponse(attendance),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Today's Attendance
|--------------------------------------------------------------------------
*/

const getTodayAttendance = async (req, res) => {
  try {
    const attendance = await attendanceService.getTodayAttendance(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Today's attendance retrieved successfully.",
      data: attendanceRepository.buildAttendanceResponse(attendance),
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Attendance History (Employee)
|--------------------------------------------------------------------------
*/

const getAttendanceHistory = async (req, res) => {
  try {
    const result = await attendanceService.getAttendanceHistory(
      req.user.id,
      req.query
    );

    result.attendance = attendanceRepository.buildAttendanceResponse(
      result.attendance
    );

    return res.status(200).json({
      success: true,
      message: "Attendance history retrieved successfully.",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| All Attendance (Admin)
|--------------------------------------------------------------------------
*/

const getAllAttendance = async (req, res) => {
  try {
    const result = await attendanceService.getAllAttendance(req.query);

    result.attendance = attendanceRepository.buildAttendanceResponse(
      result.attendance
    );

    return res.status(200).json({
      success: true,
      message: "Attendance records retrieved successfully.",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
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