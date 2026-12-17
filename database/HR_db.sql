CREATE DATABASE IF NOT EXISTS hr_attendance_db;
USE hr_attendance_db;

-- 1. Department Table
CREATE TABLE department (
    department_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    department_code VARCHAR(20) NOT NULL UNIQUE,
    department_name VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- 2. Employee Table
CREATE TABLE employee (
    employee_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_code VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    joining_date DATE NOT NULL,
    department_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT fk_employee_department FOREIGN KEY (department_id) REFERENCES department(department_id)
) ENGINE=InnoDB;

-- 3. LeaveType Table
CREATE TABLE leave_type (
    leave_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    leave_code VARCHAR(20) NOT NULL UNIQUE,
    leave_name VARCHAR(100) NOT NULL,
    annual_quota DECIMAL(5,1) NOT NULL,
    description VARCHAR(255),
    active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- 4. LeaveRequest Table
CREATE TABLE leave_request (
    leave_request_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    leave_type_id BIGINT NOT NULL,
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    total_days DECIMAL(5,1) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    reviewed_by VARCHAR(100),
    review_remarks VARCHAR(255),
    CONSTRAINT fk_leaverequest_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id),
    CONSTRAINT fk_leaverequest_leavetype FOREIGN KEY (leave_type_id) REFERENCES leave_type(leave_type_id)
) ENGINE=InnoDB;

-- 5. Attendance Table
CREATE TABLE attendance (
    attendance_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    attendance_date DATE NOT NULL,
    check_in TIME,
    check_out TIME,
    attendance_status VARCHAR(20) NOT NULL,
    remarks VARCHAR(255),
    CONSTRAINT fk_attendance_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id),
    CONSTRAINT uk_employee_attendance_date UNIQUE (employee_id, attendance_date)
) ENGINE=InnoDB;

-- Sample Seed Data
INSERT INTO department (department_code, department_name, location, active) VALUES
('DEPT-HR', 'Human Resources', 'Bengaluru', TRUE),
('DEPT-IT', 'Information Technology', 'Hyderabad', TRUE),
('DEPT-FIN', 'Finance & Accounts', 'Mumbai', TRUE);

INSERT INTO leave_type (leave_code, leave_name, annual_quota, description, active) VALUES
('CL', 'Casual Leave', 12.0, 'Personal or urgent short-term leave', TRUE),
('SL', 'Sick Leave', 10.0, 'Medical illness or recovery leave', TRUE),
('EL', 'Earned Leave', 15.0, 'Planned annual vacation leave', TRUE);
hr_attendance_dbTables