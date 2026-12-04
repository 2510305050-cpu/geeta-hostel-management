const BOYS_FIRST = [
  "Aarav", "Aditya", "Akash", "Aman", "Ankit", "Anshul", "Arjun", "Aryan", "Ayush", "Chirag",
  "Deepak", "Dev", "Gaurav", "Harsh", "Harshvardhan", "Himanshu", "Ishaan", "Karan", "Kartik", "Kunal",
  "Lakshay", "Manish", "Mohit", "Nikhil", "Nitin", "Piyush", "Pranav", "Prashant", "Rahul", "Rajat",
  "Rishabh", "Rohan", "Rohit", "Sahil", "Saurabh", "Shubham", "Vivek"
];

const GIRLS_FIRST = [
  "Aakanksha", "Aarti", "Aditi", "Ananya", "Anjali", "Ankita", "Bhavna", "Deepika", "Divya", "Garima",
  "Harshita", "Ishita", "Jyoti", "Kajal", "Kavya", "Khushi", "Komal", "Kritika", "Manisha", "Meenakshi",
  "Muskan", "Nandini", "Neha", "Nisha", "Pallavi", "Pooja", "Priya", "Ritu", "Sakshi", "Shreya",
  "Tanvi"
];

const LAST_NAMES = [
  "Sharma", "Verma", "Deswal", "Malik", "Chaudhary", "Yadav", "Rana", "Chauhan", "Tiwari", "Singh",
  "Gupta", "Aggarwal", "Bansal", "Mittal", "Goyal", "Kaushik", "Hooda", "Dahiya", "Punia", "Ahlawat",
  "Saini", "Kashyap", "Thakur", "Joshi", "Mishra", "Pandey", "Jaiswal", "Rajput", "Arora"
];

const COURSES = [
  "B.Tech CSE",
  "B.Tech AI & ML",
  "BCA",
  "BBA",
  "B.Pharma",
  "MBA",
  "B.Com (Hons)",
  "BA LLB"
];

const PHONE_PREFIXES = ["98", "97", "96", "99", "88", "70"];

const HOSTEL_SPECS = [
  {
    hostelId: "aryabhatta",
    hostelName: "Aryabhatta Hostel",
    gender: "Male",
    prefix: "A",
    rollPrefix: 2501301000,
    count: 146,
    tripleRooms: 40
  },
  {
    hostelId: "vivekanand",
    hostelName: "Vivekanand Hostel",
    gender: "Male",
    prefix: "V",
    rollPrefix: 2501302000,
    count: 132,
    tripleRooms: 36
  },
  {
    hostelId: "tagore",
    hostelName: "Tagore Hostel",
    gender: "Male",
    prefix: "T",
    rollPrefix: 2501303000,
    count: 116,
    tripleRooms: 30
  },
  {
    hostelId: "kalpana-chawla",
    hostelName: "Kalpana Chawla Hostel",
    gender: "Female",
    prefix: "KC",
    rollPrefix: 2501304000,
    count: 155,
    tripleRooms: 35
  }
];

function getRoomNumber(prefix, index, tripleRooms) {
  const tripleCapacity = tripleRooms * 3;
  const roomIndex =
    index < tripleCapacity
      ? Math.floor(index / 3)
      : tripleRooms + Math.floor((index - tripleCapacity) / 2);

  const floor = Math.floor(roomIndex / 20) + 1;
  const roomOnFloor = (roomIndex % 20) + 1;
  return `${prefix}-${floor}${String(roomOnFloor).padStart(2, "0")}`;
}

function generateAllStudents() {
  const students = [];
  let boyCounter = 0;
  let girlCounter = 0;
  let globalIndex = 1;

  for (const spec of HOSTEL_SPECS) {
    for (let i = 0; i < spec.count; i++) {
      let fullName;
      if (spec.gender === "Male") {
        const first = BOYS_FIRST[boyCounter % BOYS_FIRST.length];
        const last = LAST_NAMES[boyCounter % LAST_NAMES.length];
        fullName = `${first} ${last}`;
        boyCounter++;
      } else {
        const first = GIRLS_FIRST[girlCounter % GIRLS_FIRST.length];
        const last = LAST_NAMES[girlCounter % LAST_NAMES.length];
        fullName = `${first} ${last}`;
        girlCounter++;
      }

      const day = String((globalIndex % 20) + 5).padStart(2, "0");
      const phone =
        PHONE_PREFIXES[globalIndex % PHONE_PREFIXES.length] +
        String(10000000 + ((globalIndex * 7919) % 89999999));

      students.push({
        id: `STU-${1000 + globalIndex}`,
        rollNo: String(spec.rollPrefix + i + 1),
        name: fullName,
        gender: spec.gender,
        course: COURSES[(globalIndex + i) % COURSES.length],
        hostelId: spec.hostelId,
        hostelName: spec.hostelName,
        roomNo: getRoomNumber(spec.prefix, i, spec.tripleRooms),
        phone,
        feeStatus: globalIndex % 5 === 0 ? "Pending" : "Paid",
        allottedOn: `2026-08-${day}`
      });

      globalIndex++;
    }
  }

  return students;
}

module.exports = { generateAllStudents };