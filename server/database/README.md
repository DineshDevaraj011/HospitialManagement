# Hospital Management Database File Format

Each MongoDB collection in `hospital_management` is stored as a separate JSON array file in this directory:

| File | Collection | Description |
| --- | --- | --- |
| `users.json` | `users` | Patients, Doctors, Admin, and Staff accounts |
| `departments.json` | `departments` | Clinical departments & specialties |
| `doctors.json` | `doctors` | Doctor profiles, qualifications, timings, fees, leaves |
| `appointments.json` | `appointments` | Scheduled, rescheduled, completed, and cancelled appointments |
| `medicalrecords.json` | `medicalrecords` | Diagnoses, vitals, prescriptions, and clinical notes |
| `labreports.json` | `labreports` | Diagnostic lab tests, results, and normal ranges |
| `bills.json` | `bills` | Invoices, line items, and payment statuses |
| `contentitems.json` | `contentitems` | Services, health packages, news, testimonials, careers, FAQs, gallery |
| `contactinquiries.json` | `contactinquiries` | Public contact form submissions |
| `wardbeds.json` | `wardbeds` | Inpatient ward beds & availability |
| `admissions.json` | `admissions` | Inpatient admissions & discharge summaries |
| `pharmacyitems.json` | `pharmacyitems` | Pharmacy medicine stock & expiry |
| `staffmembers.json` | `staffmembers` | Nurses, technicians, pharmacists, and support staff |

## Refresh / Export From MongoDB
```bash
cd server
npm run export-db
```

## Import Into Any MongoDB Database
```bash
mongoimport --uri="mongodb://127.0.0.1:27017/hospital_management" --collection=users --file=users.json --jsonArray
```
