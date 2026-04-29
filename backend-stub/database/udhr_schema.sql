-- UDHR presentation schema stub (MySQL)
-- Not executed by the prototype app.

CREATE TABLE patients (
  id_number VARCHAR(13) PRIMARY KEY,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  date_of_birth DATE,
  sex VARCHAR(20),
  facility_name VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE medical_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_id_number VARCHAR(13) NOT NULL,
  visit_date DATE NOT NULL,
  diagnosis TEXT NOT NULL,
  treatment TEXT,
  prescription TEXT,
  lab_result TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_medical_records_patient
    FOREIGN KEY (patient_id_number) REFERENCES patients(id_number)
);

CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  role VARCHAR(20) NOT NULL,
  facility_name VARCHAR(120),
  username VARCHAR(120) UNIQUE,
  password_hash VARCHAR(255)
);
