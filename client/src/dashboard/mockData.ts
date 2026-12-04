// Sample data for the dashboards (this phase has no dashboard API yet).
// Field names follow the real database (status, paymentMethod, paymentStatus, paymentDeadline,
// totalAmount, approvalStatus, ...) so these arrays can later be swapped for API responses.
//
// Dates: events use fixed Asia/Colombo times (Dec 2026 to Mar 2027). Pay Later deadlines are set
// relative to page load so the countdowns always have something to show in a demo.

// ---------- types ----------

export type EventCategory = "Workshops" | "Seminars" | "Competitions" | "Cultural" | "Sports" | "Student Clubs"

export interface EventSummary {
  _id: string
  title: string
  category: EventCategory
  clubName: string
  universityName: string
  venue: string
  startDate: string // ISO with +05:30 offset
  price: number // LKR, 0 = free
  capacity: number
  registeredCount: number
  visibility: "public" | "private"
  status: "draft" | "published" | "completed" | "cancelled"
}

export type BookingStatus = "confirmed" | "pending" | "cancelled" | "expired"
export type PaymentMethod = "pay_now" | "pay_later" | "free"
export type PaymentStatus = "paid" | "unpaid" | "awaiting_verification" | "not_required"

export interface Booking {
  _id: string
  bookingRef: string
  eventId: string
  status: BookingStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  paymentDeadline: string | null // Pay Later only
  totalAmount: number // one ticket per booking
  createdAt: string
  cancelledAt?: string
  cancelReason?: "payment_window_ended" | "cancelled_by_student"
  receiptFileName?: string // set when the student uploads payment proof
  receiptSubmittedAt?: string
}

export interface Ticket {
  _id: string
  ticketCode: string
  bookingId: string
  eventId: string
  issuedAt: string
  checkedInAt: string | null
}

export interface PaymentReceipt {
  _id: string
  bookingRef: string
  eventId: string
  studentName: string
  studentEmail: string
  universityName: string
  amount: number
  bankName: string
  referenceNo: string
  fileName: string
  fileType: "image" | "pdf"
  submittedAt: string
  paymentDeadline: string
  status: "pending" | "approved" | "rejected"
  reviewedAt?: string
  rejectionReason?: string
}

export interface OrganizerRequest {
  _id: string
  name: string
  email: string
  phone: string
  universityName: string
  clubName: string
  position: string
  submittedAt: string
  approvalStatus: "pending" | "approved" | "rejected"
  note: string
  rejectionReason?: string
}

export interface Transaction {
  _id: string
  bookingRef: string
  studentName: string
  eventTitle: string
  clubName: string
  totalAmount: number
  commission: number
  paymentMethod: PaymentMethod
  status: "completed" | "pending" | "failed"
  createdAt: string
}

export interface Payout {
  _id: string
  clubName: string
  organizerName: string
  weekStart: string
  weekEnd: string
  grossAmount: number
  commissionAmount: number
  netAmount: number
  status: "pending" | "paid"
  paidAt?: string
}

export interface Notification {
  _id: string
  title: string
  message: string
  type: "booking" | "payment" | "reminder" | "system"
  read: boolean
  createdAt: string
}

export interface Activity {
  _id: string
  actor: string
  action: string
  createdAt: string
}

// ---------- helpers ----------

const LOADED_AT = Date.now()
const HOUR = 3_600_000
const fromNow = (hours: number) => new Date(LOADED_AT + hours * HOUR).toISOString()

export const COMMISSION_RATE = 0.05

// Bank account students transfer to for Pay Later bookings (sample values).
export const BANK_DETAILS = {
  bankName: "Bank of Ceylon",
  branch: "Gangodawila (Nugegoda)",
  accountName: "UniEvent Hub (Pvt) Ltd",
  accountNumber: "0081 2345 6789",
}

// ---------- events ----------

export const EVENTS: EventSummary[] = [
  { _id: "ev01", title: "Hack the Pearl 2026", category: "Competitions", clubName: "IEEE Student Branch", universityName: "University of Sri Jayewardenepura", venue: "Sumangala Hall, USJ", startDate: "2026-12-02T08:30:00+05:30", price: 1000, capacity: 120, registeredCount: 118, visibility: "public", status: "completed" },
  { _id: "ev02", title: "Christmas Carol Night", category: "Cultural", clubName: "Rotaract Club", universityName: "University of Sri Jayewardenepura", venue: "Open Air Theatre, USJ", startDate: "2026-12-01T18:30:00+05:30", price: 0, capacity: 300, registeredCount: 276, visibility: "public", status: "completed" },
  { _id: "ev03", title: "Intro to Cloud Computing Workshop", category: "Workshops", clubName: "AWS Cloud Club", universityName: "University of Moratuwa", venue: "CSE Auditorium, University of Moratuwa", startDate: "2026-12-12T09:00:00+05:30", price: 1500, capacity: 80, registeredCount: 74, visibility: "public", status: "published" },
  { _id: "ev04", title: "Colours of Campus Cultural Night", category: "Cultural", clubName: "Arts Circle", universityName: "University of Kelaniya", venue: "Wijesundara Hall, University of Kelaniya", startDate: "2026-12-19T18:00:00+05:30", price: 2000, capacity: 400, registeredCount: 312, visibility: "public", status: "published" },
  { _id: "ev05", title: "Inter-University Debate Championship", category: "Competitions", clubName: "Debating Society", universityName: "University of Peradeniya", venue: "Arts Theatre, University of Peradeniya", startDate: "2027-01-16T09:30:00+05:30", price: 750, capacity: 150, registeredCount: 121, visibility: "public", status: "published" },
  { _id: "ev06", title: "AI in Healthcare Seminar", category: "Seminars", clubName: "Science Society", universityName: "University of Colombo", venue: "Faculty of Science, University of Colombo", startDate: "2027-01-23T14:00:00+05:30", price: 0, capacity: 200, registeredCount: 143, visibility: "public", status: "published" },
  { _id: "ev07", title: "Mount Lavinia Beach Clean-up", category: "Student Clubs", clubName: "Leo Club", universityName: "University of Sri Jayewardenepura", venue: "Mount Lavinia Beach", startDate: "2026-12-20T07:00:00+05:30", price: 0, capacity: 100, registeredCount: 66, visibility: "public", status: "published" },
  { _id: "ev08", title: "Battle of the Bands 2027", category: "Competitions", clubName: "Music Society", universityName: "University of Moratuwa", venue: "Main Grounds, University of Moratuwa", startDate: "2027-02-06T17:00:00+05:30", price: 1200, capacity: 500, registeredCount: 388, visibility: "public", status: "published" },
  { _id: "ev09", title: "Inter-Faculty Cricket Sixes", category: "Sports", clubName: "Sports Council", universityName: "University of Sri Jayewardenepura", venue: "USJ Grounds, Nugegoda", startDate: "2027-02-20T08:00:00+05:30", price: 500, capacity: 240, registeredCount: 180, visibility: "public", status: "published" },
  { _id: "ev10", title: "Robotics Bootcamp", category: "Workshops", clubName: "Robotics Club", universityName: "SLIIT", venue: "Malabe Campus, SLIIT", startDate: "2027-03-06T09:00:00+05:30", price: 1800, capacity: 60, registeredCount: 41, visibility: "public", status: "published" },
  { _id: "ev11", title: "Startup Pitch Night", category: "Competitions", clubName: "Entrepreneurship Circle", universityName: "University of Kelaniya", venue: "Business Faculty Auditorium, University of Kelaniya", startDate: "2027-03-13T18:00:00+05:30", price: 500, capacity: 180, registeredCount: 97, visibility: "public", status: "published" },
  { _id: "ev12", title: "Design Thinking Workshop", category: "Workshops", clubName: "IEEE WIE Affinity Group", universityName: "University of Ruhuna", venue: "Faculty of Engineering, Galle", startDate: "2027-02-27T10:00:00+05:30", price: 1000, capacity: 70, registeredCount: 38, visibility: "public", status: "published" },
  { _id: "ev13", title: "Classical Dance Recital", category: "Cultural", clubName: "Aesthetic Society", universityName: "University of the Visual and Performing Arts", venue: "Lionel Wendt Theatre, Colombo 07", startDate: "2027-03-20T18:30:00+05:30", price: 1500, capacity: 350, registeredCount: 210, visibility: "public", status: "published" },
]

export const eventById = (id: string) => EVENTS.find((e) => e._id === id)!

// ---------- student (logged-in student's bookings, tickets, notifications) ----------

export const STUDENT_BOOKINGS: Booking[] = [
  { _id: "bk01", bookingRef: "UEH-261202-0412", eventId: "ev01", status: "confirmed", paymentMethod: "pay_now", paymentStatus: "paid", paymentDeadline: null, totalAmount: 1000, createdAt: "2026-11-10T10:15:00+05:30" },
  { _id: "bk02", bookingRef: "UEH-261201-0088", eventId: "ev02", status: "confirmed", paymentMethod: "free", paymentStatus: "not_required", paymentDeadline: null, totalAmount: 0, createdAt: "2026-11-18T19:02:00+05:30" },
  { _id: "bk03", bookingRef: "UEH-261212-0841", eventId: "ev03", status: "confirmed", paymentMethod: "pay_now", paymentStatus: "paid", paymentDeadline: null, totalAmount: 1500, createdAt: "2026-11-25T08:40:00+05:30" },
  { _id: "bk04", bookingRef: "UEH-261219-1290", eventId: "ev04", status: "pending", paymentMethod: "pay_later", paymentStatus: "unpaid", paymentDeadline: fromNow(23.255), totalAmount: 2000, createdAt: fromNow(-24.75) },
  { _id: "bk05", bookingRef: "UEH-270116-0233", eventId: "ev05", status: "pending", paymentMethod: "pay_later", paymentStatus: "awaiting_verification", paymentDeadline: fromNow(-3), totalAmount: 750, createdAt: fromNow(-51), receiptFileName: "boc-slip-debate.jpg", receiptSubmittedAt: fromNow(-20) },
  { _id: "bk06", bookingRef: "UEH-270123-0517", eventId: "ev06", status: "confirmed", paymentMethod: "free", paymentStatus: "not_required", paymentDeadline: null, totalAmount: 0, createdAt: "2026-12-01T12:20:00+05:30" },
  { _id: "bk07", bookingRef: "UEH-261220-0064", eventId: "ev07", status: "cancelled", paymentMethod: "free", paymentStatus: "not_required", paymentDeadline: null, totalAmount: 0, createdAt: "2026-11-20T16:45:00+05:30", cancelledAt: "2026-11-28T09:10:00+05:30", cancelReason: "cancelled_by_student" },
  { _id: "bk08", bookingRef: "UEH-270206-0951", eventId: "ev08", status: "expired", paymentMethod: "pay_later", paymentStatus: "unpaid", paymentDeadline: "2026-11-30T21:00:00+05:30", totalAmount: 1200, createdAt: "2026-11-28T21:00:00+05:30", cancelReason: "payment_window_ended" },
  { _id: "bk09", bookingRef: "UEH-270220-0377", eventId: "ev09", status: "pending", paymentMethod: "pay_later", paymentStatus: "unpaid", paymentDeadline: fromNow(53), totalAmount: 500, createdAt: fromNow(-19) },
]

export const STUDENT_TICKETS: Ticket[] = [
  { _id: "tk01", ticketCode: "TKT-7F3A-0412", bookingId: "bk01", eventId: "ev01", issuedAt: "2026-11-10T10:15:00+05:30", checkedInAt: "2026-12-02T08:21:00+05:30" },
  { _id: "tk02", ticketCode: "TKT-2C91-0088", bookingId: "bk02", eventId: "ev02", issuedAt: "2026-11-18T19:02:00+05:30", checkedInAt: "2026-12-01T18:12:00+05:30" },
  { _id: "tk03", ticketCode: "TKT-9B04-0841", bookingId: "bk03", eventId: "ev03", issuedAt: "2026-11-25T08:40:00+05:30", checkedInAt: null },
  { _id: "tk06", ticketCode: "TKT-51DE-0517", bookingId: "bk06", eventId: "ev06", issuedAt: "2026-12-01T12:20:00+05:30", checkedInAt: null },
]

export const STUDENT_NOTIFICATIONS: Notification[] = [
  { _id: "nt01", title: "Payment due soon", message: "Pay for Colours of Campus Cultural Night before the deadline to keep your place.", type: "payment", read: false, createdAt: fromNow(-1) },
  { _id: "nt02", title: "Receipt received", message: "Your payment proof for the Inter-University Debate Championship is waiting for the organizer to verify it.", type: "payment", read: false, createdAt: fromNow(-20) },
  { _id: "nt03", title: "Event reminder", message: "Intro to Cloud Computing Workshop starts on 12 Dec 2026 at 9:00 AM.", type: "reminder", read: false, createdAt: "2026-12-03T09:00:00+05:30" },
  { _id: "nt04", title: "Thanks for attending", message: "You checked in to Hack the Pearl 2026. We hope you enjoyed it.", type: "booking", read: true, createdAt: "2026-12-02T18:00:00+05:30" },
  { _id: "nt05", title: "Booking expired", message: "Your Battle of the Bands 2027 booking expired because the payment window ended.", type: "booking", read: true, createdAt: "2026-11-30T21:00:00+05:30" },
]

// ---------- club admin ----------

export const CLUB = { name: "IEEE Student Branch", universityName: "University of Sri Jayewardenepura" }

export const CLUB_EVENTS: EventSummary[] = [
  { _id: "ce01", title: "Hack the Pearl 2026", category: "Competitions", clubName: CLUB.name, universityName: CLUB.universityName, venue: "Sumangala Hall, USJ", startDate: "2026-12-02T08:30:00+05:30", price: 1000, capacity: 120, registeredCount: 118, visibility: "public", status: "completed" },
  { _id: "ce02", title: "Intro to IoT Workshop", category: "Workshops", clubName: CLUB.name, universityName: CLUB.universityName, venue: "Computer Lab 3, Faculty of Applied Sciences", startDate: "2026-12-17T09:00:00+05:30", price: 1500, capacity: 120, registeredCount: 92, visibility: "public", status: "published" },
  { _id: "ce03", title: "Women in Engineering Meetup", category: "Student Clubs", clubName: CLUB.name, universityName: CLUB.universityName, venue: "Senate Room, USJ", startDate: "2027-01-09T15:00:00+05:30", price: 500, capacity: 60, registeredCount: 41, visibility: "private", status: "published" },
  { _id: "ce04", title: "IEEE Day Tech Talk", category: "Seminars", clubName: CLUB.name, universityName: CLUB.universityName, venue: "Sumangala Hall, USJ", startDate: "2027-02-03T14:00:00+05:30", price: 750, capacity: 200, registeredCount: 65, visibility: "public", status: "published" },
  { _id: "ce05", title: "Robo Wars 2027", category: "Competitions", clubName: CLUB.name, universityName: CLUB.universityName, venue: "Main Gymnasium, USJ", startDate: "2027-03-27T09:00:00+05:30", price: 1000, capacity: 150, registeredCount: 0, visibility: "public", status: "draft" },
]

export const CLUB_RECEIPTS: PaymentReceipt[] = [
  { _id: "rc01", bookingRef: "UEH-261217-1104", eventId: "ce02", studentName: "Nimali Perera", studentEmail: "nimali.p@sjp.ac.lk", universityName: "University of Sri Jayewardenepura", amount: 1500, bankName: "Bank of Ceylon", referenceNo: "BOC-88214077", fileName: "nimali-boc-slip.jpg", fileType: "image", submittedAt: fromNow(-2), paymentDeadline: fromNow(20.5), status: "pending" },
  { _id: "rc02", bookingRef: "UEH-270203-0219", eventId: "ce04", studentName: "Kasun Jayawardena", studentEmail: "kasun.j@uom.lk", universityName: "University of Moratuwa", amount: 750, bankName: "Commercial Bank", referenceNo: "CMB-55091233", fileName: "kasun-transfer.pdf", fileType: "pdf", submittedAt: fromNow(-6), paymentDeadline: fromNow(-1.5), status: "pending" },
  { _id: "rc03", bookingRef: "UEH-261217-1131", eventId: "ce02", studentName: "Fathima Rizwan", studentEmail: "fathima.r@kln.ac.lk", universityName: "University of Kelaniya", amount: 1500, bankName: "Sampath Bank", referenceNo: "SMP-30417852", fileName: "fathima-sampath.png", fileType: "image", submittedAt: fromNow(-0.6), paymentDeadline: fromNow(47), status: "pending" },
  { _id: "rc04", bookingRef: "UEH-270109-0057", eventId: "ce03", studentName: "Tharindu Wickramasinghe", studentEmail: "tharindu.w@sjp.ac.lk", universityName: "University of Sri Jayewardenepura", amount: 500, bankName: "People's Bank", referenceNo: "PPL-71120984", fileName: "tharindu-slip.jpg", fileType: "image", submittedAt: fromNow(-3.2), paymentDeadline: fromNow(6.25), status: "pending" },
  { _id: "rc05", bookingRef: "UEH-261217-1052", eventId: "ce02", studentName: "Sachini Fernando", studentEmail: "sachini.f@sjp.ac.lk", universityName: "University of Sri Jayewardenepura", amount: 1500, bankName: "Hatton National Bank", referenceNo: "HNB-40023118", fileName: "sachini-hnb.jpg", fileType: "image", submittedAt: "2026-12-02T11:40:00+05:30", paymentDeadline: "2026-12-03T10:00:00+05:30", status: "approved", reviewedAt: "2026-12-02T15:05:00+05:30" },
  { _id: "rc06", bookingRef: "UEH-270203-0188", eventId: "ce04", studentName: "Dilan Rathnayake", studentEmail: "dilan.r@pdn.ac.lk", universityName: "University of Peradeniya", amount: 750, bankName: "Bank of Ceylon", referenceNo: "BOC-88190342", fileName: "dilan-receipt.pdf", fileType: "pdf", submittedAt: "2026-12-01T20:15:00+05:30", paymentDeadline: "2026-12-02T18:00:00+05:30", status: "approved", reviewedAt: "2026-12-02T09:30:00+05:30" },
  { _id: "rc07", bookingRef: "UEH-261217-0997", eventId: "ce02", studentName: "Ishara Gunasekara", studentEmail: "ishara.g@sjp.ac.lk", universityName: "University of Sri Jayewardenepura", amount: 1000, bankName: "Commercial Bank", referenceNo: "CMB-55017764", fileName: "ishara-slip.jpg", fileType: "image", submittedAt: "2026-11-30T14:00:00+05:30", paymentDeadline: "2026-12-01T12:00:00+05:30", status: "rejected", reviewedAt: "2026-11-30T17:45:00+05:30", rejectionReason: "The slip shows LKR 1,000 but the ticket is LKR 1,500." },
]

export const CLUB_NOTIFICATIONS: Notification[] = [
  { _id: "cn01", title: "New payment receipt", message: "Fathima Rizwan uploaded a receipt for Intro to IoT Workshop.", type: "payment", read: false, createdAt: fromNow(-0.6) },
  { _id: "cn02", title: "Event almost full", message: "Intro to IoT Workshop has 92 of 120 places taken.", type: "booking", read: false, createdAt: fromNow(-5) },
  { _id: "cn03", title: "Payout scheduled", message: "Your payout for 23 to 29 Nov is being processed.", type: "system", read: true, createdAt: "2026-11-30T10:00:00+05:30" },
]

// Registrations per week (last 8 weeks) for the line chart.
export const CLUB_REGISTRATIONS_WEEKLY = [
  { week: "12 Oct", count: 14 },
  { week: "19 Oct", count: 22 },
  { week: "26 Oct", count: 31 },
  { week: "2 Nov", count: 27 },
  { week: "9 Nov", count: 45 },
  { week: "16 Nov", count: 58 },
  { week: "23 Nov", count: 63 },
  { week: "30 Nov", count: 56 },
]

export const CLUB_ATTENDANCE = { eventTitle: "Hack the Pearl 2026", attended: 104, noShow: 14 }

// ---------- super admin ----------

export const PLATFORM_STATS = { totalUsers: 8482, activeOrganizers: 56, events: 124, transactions: 4_812_500, commission: 240_625 }

export const ORGANIZER_REQUESTS: OrganizerRequest[] = [
  { _id: "or01", name: "Hasini Abeysekara", email: "hasini.a@kln.ac.lk", phone: "077 214 8890", universityName: "University of Kelaniya", clubName: "Photography Club", position: "President", submittedAt: "2026-12-03T10:12:00+05:30", approvalStatus: "pending", note: "We run a monthly photo walk and an annual exhibition with around 200 visitors." },
  { _id: "or02", name: "Mohamed Arshad", email: "arshad.m@seu.ac.lk", phone: "075 610 2234", universityName: "South Eastern University of Sri Lanka", clubName: "Tamil Literary Union", position: "Secretary", submittedAt: "2026-12-02T16:40:00+05:30", approvalStatus: "pending", note: "Organizes the inter-faculty poetry competition and a cultural night in March." },
  { _id: "or03", name: "Chamodi Senanayake", email: "chamodi.s@ruh.ac.lk", phone: "071 998 4410", universityName: "University of Ruhuna", clubName: "IEEE WIE Affinity Group", position: "Chairperson", submittedAt: "2026-12-02T09:05:00+05:30", approvalStatus: "pending", note: "Hosts workshops for women in engineering. Faculty advisor letter attached." },
  { _id: "or04", name: "Pasindu Herath", email: "pasindu.h@rjt.ac.lk", phone: "070 331 5567", universityName: "Rajarata University of Sri Lanka", clubName: "Astronomy Society", position: "Treasurer", submittedAt: "2026-12-01T13:30:00+05:30", approvalStatus: "pending", note: "Stargazing camps twice a semester, open to all faculties." },
  { _id: "or05", name: "Kavindi Rajapaksha", email: "kavindi.r@uom.lk", phone: "077 845 1029", universityName: "University of Moratuwa", clubName: "Music Society", position: "President", submittedAt: "2026-11-27T11:00:00+05:30", approvalStatus: "approved", note: "Organizers of Battle of the Bands." },
  { _id: "or06", name: "Ruwan Bandara", email: "ruwan.b@gmail.com", phone: "076 120 7781", universityName: "Wayamba University of Sri Lanka", clubName: "Gaming Club", position: "Member", submittedAt: "2026-11-25T15:20:00+05:30", approvalStatus: "rejected", note: "Wants to run an e-sports tournament.", rejectionReason: "Please apply with a university email and a letter from your faculty advisor." },
]

export const TRANSACTIONS: Transaction[] = [
  { _id: "tx01", bookingRef: "UEH-261217-1052", studentName: "Sachini Fernando", eventTitle: "Intro to IoT Workshop", clubName: "IEEE Student Branch, USJ", totalAmount: 1500, commission: 75, paymentMethod: "pay_later", status: "completed", createdAt: "2026-12-03T15:05:00+05:30" },
  { _id: "tx02", bookingRef: "UEH-270206-1022", studentName: "Ravindu Jayasinghe", eventTitle: "Battle of the Bands 2027", clubName: "Music Society, UoM", totalAmount: 1200, commission: 60, paymentMethod: "pay_now", status: "completed", createdAt: "2026-12-03T12:48:00+05:30" },
  { _id: "tx03", bookingRef: "UEH-261219-1301", studentName: "Tharushi Perera", eventTitle: "Colours of Campus Cultural Night", clubName: "Arts Circle, UoK", totalAmount: 2000, commission: 100, paymentMethod: "pay_later", status: "pending", createdAt: "2026-12-03T10:30:00+05:30" },
  { _id: "tx04", bookingRef: "UEH-261212-0866", studentName: "Akash Fernando", eventTitle: "Intro to Cloud Computing Workshop", clubName: "AWS Cloud Club, UoM", totalAmount: 1500, commission: 75, paymentMethod: "pay_now", status: "failed", createdAt: "2026-12-02T21:14:00+05:30" },
  { _id: "tx05", bookingRef: "UEH-270116-0241", studentName: "Dinithi Wijesinghe", eventTitle: "Inter-University Debate Championship", clubName: "Debating Society, UoP", totalAmount: 750, commission: 37.5, paymentMethod: "pay_now", status: "completed", createdAt: "2026-12-02T17:02:00+05:30" },
  { _id: "tx06", bookingRef: "UEH-270220-0390", studentName: "Sahan Kumara", eventTitle: "Inter-Faculty Cricket Sixes", clubName: "Sports Council, USJ", totalAmount: 500, commission: 25, paymentMethod: "pay_later", status: "pending", createdAt: "2026-12-02T09:40:00+05:30" },
]

export const PAYOUTS: Payout[] = [
  { _id: "po01", clubName: "IEEE Student Branch, USJ", organizerName: "Demo Club Admin", weekStart: "2026-11-23", weekEnd: "2026-11-29", grossAmount: 96_000, commissionAmount: 4_800, netAmount: 91_200, status: "pending" },
  { _id: "po02", clubName: "Music Society, UoM", organizerName: "Kavindi Rajapaksha", weekStart: "2026-11-23", weekEnd: "2026-11-29", grossAmount: 142_800, commissionAmount: 7_140, netAmount: 135_660, status: "pending" },
  { _id: "po03", clubName: "Arts Circle, UoK", organizerName: "Nadeesha Liyanage", weekStart: "2026-11-23", weekEnd: "2026-11-29", grossAmount: 64_000, commissionAmount: 3_200, netAmount: 60_800, status: "pending" },
  { _id: "po04", clubName: "AWS Cloud Club, UoM", organizerName: "Yasiru Dissanayake", weekStart: "2026-11-16", weekEnd: "2026-11-22", grossAmount: 52_500, commissionAmount: 2_625, netAmount: 49_875, status: "paid", paidAt: "2026-11-24T11:00:00+05:30" },
]

// Monthly gross ticket revenue and platform commission (LKR).
export const PLATFORM_REVENUE_MONTHLY = [
  { month: "Jul", revenue: 412_000 },
  { month: "Aug", revenue: 538_500 },
  { month: "Sep", revenue: 801_000 },
  { month: "Oct", revenue: 965_000 },
  { month: "Nov", revenue: 1_284_000 },
  { month: "Dec", revenue: 812_000 },
].map((m) => ({ ...m, commission: Math.round(m.revenue * COMMISSION_RATE) }))

export const TOP_UNIVERSITIES = [
  { name: "University of Sri Jayewardenepura", short: "USJ", events: 28 },
  { name: "University of Moratuwa", short: "UoM", events: 24 },
  { name: "University of Colombo", short: "UoC", events: 19 },
  { name: "University of Kelaniya", short: "UoK", events: 17 },
  { name: "University of Peradeniya", short: "UoP", events: 14 },
  { name: "SLIIT", short: "SLIIT", events: 11 },
]

export const ADMIN_NOTIFICATIONS: Notification[] = [
  { _id: "an01", title: "New organizer request", message: "Hasini Abeysekara (Photography Club, University of Kelaniya) is waiting for approval.", type: "system", read: false, createdAt: "2026-12-03T10:12:00+05:30" },
  { _id: "an02", title: "Weekly payouts ready", message: "3 organizer payouts for 23 to 29 Nov are ready to be paid.", type: "payment", read: false, createdAt: "2026-11-30T09:00:00+05:30" },
  { _id: "an03", title: "Failed transaction", message: "A card payment for Intro to Cloud Computing Workshop failed.", type: "payment", read: true, createdAt: "2026-12-02T21:14:00+05:30" },
]

export const PLATFORM_ACTIVITY: Activity[] = [
  { _id: "ac01", actor: "Hasini Abeysekara", action: "requested organizer access for Photography Club, University of Kelaniya", createdAt: "2026-12-03T10:12:00+05:30" },
  { _id: "ac02", actor: "IEEE Student Branch, USJ", action: "published Robo Wars 2027 as a draft", createdAt: "2026-12-03T09:20:00+05:30" },
  { _id: "ac03", actor: "System", action: "expired 14 unpaid Pay Later bookings", createdAt: "2026-12-03T00:00:00+05:30" },
  { _id: "ac04", actor: "Music Society, UoM", action: "verified 22 payment receipts", createdAt: "2026-12-02T19:30:00+05:30" },
  { _id: "ac05", actor: "Platform admin", action: "marked the AWS Cloud Club payout as paid", createdAt: "2026-11-24T11:00:00+05:30" },
]
