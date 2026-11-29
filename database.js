/* eslint-disable no-unused-vars */
const express = require('express');
const sql = require('mssql');
const bodyParser = require('body-parser');
const getDbConfig = require('./dbconfig');
const axios = require('axios');
const path = require('path');

const helper = require('./ExpressApi/helper');
const ApplyLeave = require('./ExpressApi/LeaveApi');
const ApplyPermission = require('./ExpressApi/PermissionApi');
const Login = require('./ExpressApi/LoginApi');
const VerifyOtp = require('./ExpressApi/LoginApi');
const LeaveDetails = require('./ExpressApi/LeaveApi');
const PermissionDetails = require('./ExpressApi/PermissionApi');
const AttendanceEntry = require('./ExpressApi/AttendanceApi');
const ActiveUserCheck = require('./ExpressApi/SplashScreenApi');
const profile = require('./ExpressApi/ProfileApi');
const Attendancepresents = require('./ExpressApi/AttendancePresentApi');
const TaskApply = require('./ExpressApi/TaskApi');
const TaskSheetMain = require('./ExpressApi/TaskApi');
const ApplyOnDuty = require('./ExpressApi/OndutyEntryApi');
const Attendancecalender = require('./ExpressApi/AttendancePresentApi');
const LeaveTypes = require('./ExpressApi/Lev&PerDaysApi');
const PermissionDays = require('./ExpressApi/Lev&PerDaysApi');
const Department_List = require('./ExpressApi/EmployeeListApi');
const Designation_List = require('./ExpressApi/EmployeeListApi');
const Employee_List = require('./ExpressApi/EmployeeListApi');
const ReimbursementAdd = require('./ExpressApi/ReimbursementApi');
const ReimbursementList = require('./ExpressApi/ReimbursementApi');
const UnitList = require('./ExpressApi/EmployeeListApi');
const AttendanceWeeklyChart = require('./ExpressApi/AttendanceChartApi');
const AttendanceMonthlyChart = require('./ExpressApi/AttendanceChartApi');
const RequestGetDetails = require('./ExpressApi/ReimbursementApi');
const EmployeeCounts = require('./ExpressApi/EmployeeListApi');
const ApprovedReimbursementRequest = require('./ExpressApi/ReimbursementApi');
const UpdateProfile = require('./ExpressApi/ProfileApi');
const app = express();
const port = 5000;
app.use(bodyParser.json());
let dbConnected = false;

let pool;
const imagePath = path.join('D:/hrimages');
app.use('/hrimages', express.static(imagePath));
app.use('/images', express.static('D:/EmployeeProfiles'));
app.use('/policy-pdf', express.static('D:/hrimages'));

app.post('/connect', async (req, res) => {
  try {
    const dbConfig = getDbConfig(req.body);
    console.log('Generated DB Config:', dbConfig);

    pool = await sql.connect(dbConfig);
    dbConnected = true;
    console.log('Connected to SQL Server');
    res.status(200).json({ message: 'Connected to database successfully' });

    app.use('/api',Login(pool));
    app.use('/api',VerifyOtp(pool));
    app.use('/api',ApplyLeave(pool));
    app.use('/api',ApplyPermission(pool));
    app.use('/api',LeaveDetails(pool));
    app.use('/api',PermissionDetails(pool));
    app.use('/api',AttendanceEntry(pool));
    app.use('/api',ActiveUserCheck(pool));
    app.use('/api',profile(pool));
    app.use('/api',Attendancepresents(pool));
    app.use('/api',TaskApply(pool));
    app.use('/api',TaskSheetMain(pool));
    app.use('/api',ApplyOnDuty(pool));
    app.use('/api',Attendancecalender(pool));
    app.use('/api',LeaveTypes(pool));
    app.use('/api',PermissionDays(pool));
    app.use('/api',Department_List(pool));
    app.use('/api',Designation_List(pool));
    app.use('/api',Employee_List(pool));
    app.use('/api',ReimbursementAdd(pool));
    app.use('/api',ReimbursementList(pool));
    app.use('/api',UnitList(pool));
    app.use('/api',AttendanceWeeklyChart(pool));
    app.use('/api',AttendanceMonthlyChart(pool));
    app.use('/api',RequestGetDetails(pool));
    app.use('/api',EmployeeCounts(pool));
    app.use('/api',ApprovedReimbursementRequest(pool));
    app.use('/api',UpdateProfile(pool));







  } catch (err) {
    console.error('Connection Error:', err.message);
    res.status(500).json({ message: 'Failed to connect to the database', error: err.message });
  }
});
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
