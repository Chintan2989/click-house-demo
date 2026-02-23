import mongoose from 'mongoose';
import { env } from '../config/env';
import { Branch } from '../modules/branch/branch.model';
import { Course } from '../modules/course/course.model';
import { Teacher } from '../modules/teacher/teacher.model';
import { Class } from '../modules/class/class.model';
import { Student } from '../modules/student/student.model';

// IDs provided
const ORG_ID = '699a8de687e4e9ede7507e48';
const SCHOOL_CAMPUS_ID = '699a92ab90f59ecd9029e0a6';
const COLLEGE_CAMPUS_ID = '699a8e8287e4e9ede7507e54';

// Dummy admin user ID for createdBy fields (create a placeholder)
const ADMIN_USER_ID = new mongoose.Types.ObjectId();

// Random name generators
const firstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Arnav', 'Ayaan', 'Krishna', 'Ishaan',
  'Shaurya', 'Atharv', 'Advait', 'Aadhya', 'Ananya', 'Pari', 'Anika', 'Sara', 'Diya', 'Anaya',
  'Advik', 'Kabir', 'Kiaan', 'Rohan', 'Reyansh', 'Aayan', 'Aryan', 'Rudra', 'Pranav', 'Ved',
  'Anvi', 'Avni', 'Navya', 'Myra', 'Saanvi', 'Ira', 'Riya', 'Khushi', 'Prisha', 'Tara',
  'Dhruv', 'Kian', 'Laksh', 'Aadhav', 'Yash', 'Arush', 'Daksh', 'Viraj', 'Shivansh', 'Hriday'
];

const lastNames = [
  'Sharma', 'Verma', 'Kumar', 'Singh', 'Patel', 'Reddy', 'Gupta', 'Joshi', 'Mehta', 'Desai',
  'Iyer', 'Nair', 'Rao', 'Kulkarni', 'Agarwal', 'Kapoor', 'Malhotra', 'Chopra', 'Ahuja', 'Bose',
  'Das', 'Roy', 'Banerjee', 'Mukherjee', 'Chatterjee', 'Sen', 'Dutta', 'Ghosh', 'Sinha', 'Jha'
];

const parentFirstNames = [
  'Rajesh', 'Amit', 'Suresh', 'Ramesh', 'Vijay', 'Anil', 'Manoj', 'Sanjay', 'Prakash', 'Mahesh',
  'Priya', 'Sunita', 'Meena', 'Kavita', 'Pooja', 'Neha', 'Rekha', 'Anita', 'Seema', 'Rupa',
  'Deepak', 'Ashok', 'Ravi', 'Ajay', 'Pankaj', 'Sandeep', 'Naresh', 'Dinesh', 'Mukesh', 'Arvind'
];

const schoolSubjects = [
  'Mathematics', 'Science', 'English', 'Hindi', 'Social Studies', 
  'Computer Science', 'Physics', 'Chemistry', 'Biology', 'History',
  'Geography', 'Economics', 'Physical Education', 'Art', 'Music'
];

const collegeSubjects = [
  'Data Structures', 'Algorithms', 'Database Systems', 'Operating Systems', 'Computer Networks',
  'Machine Learning', 'Artificial Intelligence', 'Web Development', 'Mobile Development', 'Cloud Computing',
  'Software Engineering', 'Digital Electronics', 'Microprocessors', 'Signals and Systems', 'Control Systems',
  'Thermodynamics', 'Fluid Mechanics', 'Strength of Materials', 'Engineering Drawing', 'Workshop Practice'
];

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEmail(firstName: string, lastName: string, domain: string = 'example.com'): string {
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`;
}

function generatePhone(): string {
  return `${Math.floor(Math.random() * 9000000000) + 1000000000}`;
}

function generateEnrollmentNumber(prefix: string, index: number): string {
  return `${prefix}${String(index).padStart(5, '0')}`;
}

async function connectDB() {
  try {
    await mongoose.connect(env.mongodbUri);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

async function clearExistingData() {
  console.log('\n🗑️  Clearing existing dummy data...');
  
  await Student.deleteMany({ 
    organizationId: ORG_ID,
    campus: { $in: [SCHOOL_CAMPUS_ID, COLLEGE_CAMPUS_ID] }
  });
  
  await Class.deleteMany({ 
    organizationId: ORG_ID,
    campus: { $in: [SCHOOL_CAMPUS_ID, COLLEGE_CAMPUS_ID] }
  });
  
  await Teacher.deleteMany({ 
    organizationId: ORG_ID,
    campus: { $in: [SCHOOL_CAMPUS_ID, COLLEGE_CAMPUS_ID] }
  });
  
  await Branch.deleteMany({ 
    organizationId: ORG_ID,
    campus: { $in: [SCHOOL_CAMPUS_ID, COLLEGE_CAMPUS_ID] }
  });
  
  await Course.deleteMany({ 
    organizationId: ORG_ID,
    campus: { $in: [SCHOOL_CAMPUS_ID, COLLEGE_CAMPUS_ID] }
  });
  
  console.log('✅ Cleared existing data');
}

async function seedSchoolData() {
  console.log('\n🏫 Seeding School Campus Data...');
  
  // 1. Create Divisions (Branches)
  console.log('📁 Creating divisions...');
  const divisions = await Branch.insertMany([
    {
      branchName: 'Division A',
      campus: SCHOOL_CAMPUS_ID,
      organizationId: ORG_ID,
      createdBy: ADMIN_USER_ID,
      isActive: true
    },
    {
      branchName: 'Division B',
      campus: SCHOOL_CAMPUS_ID,
      organizationId: ORG_ID,
      createdBy: ADMIN_USER_ID,
      isActive: true
    },
    {
      branchName: 'Division C',
      campus: SCHOOL_CAMPUS_ID,
      organizationId: ORG_ID,
      createdBy: ADMIN_USER_ID,
      isActive: true
    },
    {
      branchName: 'Division D',
      campus: SCHOOL_CAMPUS_ID,
      organizationId: ORG_ID,
      createdBy: ADMIN_USER_ID,
      isActive: true
    }
  ]);
  console.log(`✅ Created ${divisions.length} divisions`);

  // 2. Create Teachers
  console.log('👨‍🏫 Creating teachers...');
  const teachers: any[] = [];
  for (let i = 0; i < 25; i++) {
    const firstName = randomElement(firstNames);
    const lastName = randomElement(lastNames);
    teachers.push({
      name: `${firstName} ${lastName}`,
      user: new mongoose.Types.ObjectId(), // Dummy user ID
      email: generateEmail(firstName, lastName, 'school.edu'),
      phone: generatePhone(),
      subject: randomElement(schoolSubjects),
      qualification: randomElement(['B.Ed', 'M.Ed', 'B.Sc B.Ed', 'M.Sc', 'M.A']),
      experience: Math.floor(Math.random() * 20) + 1,
      salary: Math.floor(Math.random() * 30000) + 35000,
      campus: SCHOOL_CAMPUS_ID,
      organizationId: ORG_ID,
      isActive: true
    });
  }
  const createdTeachers = await Teacher.insertMany(teachers);
  console.log(`✅ Created ${createdTeachers.length} teachers`);

  // 3. Create Classes (15 classes: Class 1 to Class 12, plus 3 nursery classes)
  console.log('🎓 Creating classes...');
  const classes: any[] = [];
  
  // Nursery classes
  const nurseryClasses = ['Nursery', 'LKG', 'UKG'];
  for (const className of nurseryClasses) {
    for (const division of divisions) {
      classes.push({
        name: className,
        branch: division._id,
        classTeacher: randomElement(createdTeachers)._id,
        room: `Room ${Math.floor(Math.random() * 50) + 1}`,
        maxCapacity: 35,
        students: [],
        campus: SCHOOL_CAMPUS_ID,
        organizationId: ORG_ID,
        isActive: true
      });
    }
  }
  
  // Class 1 to Class 12
  for (let grade = 1; grade <= 12; grade++) {
    for (const division of divisions) {
      classes.push({
        name: `Class ${grade}`,
        branch: division._id,
        classTeacher: randomElement(createdTeachers)._id,
        room: `Room ${Math.floor(Math.random() * 50) + 1}`,
        maxCapacity: 40,
        students: [],
        campus: SCHOOL_CAMPUS_ID,
        organizationId: ORG_ID,
        isActive: true
      });
    }
  }
  
  const createdClasses = await Class.insertMany(classes);
  console.log(`✅ Created ${createdClasses.length} classes`);

  // 4. Create Students
  console.log('👨‍🎓 Creating students...');
  const students: any[] = [];
  let studentIndex = 1000;
  
  for (const cls of createdClasses) {
    // 8-10 students per class
    const studentsPerClass = Math.floor(Math.random() * 3) + 8;
    const classStudentIds: any[] = [];
    
    for (let i = 0; i < studentsPerClass; i++) {
      const firstName = randomElement(firstNames);
      const lastName = randomElement(lastNames);
      const parentFirstName = randomElement(parentFirstNames);
      
      const student = {
        name: `${firstName} ${lastName}`,
        email: generateEmail(firstName, lastName, 'student.edu'),
        phone: generatePhone(),
        grade: cls.name,
        class: cls._id,
        branch: cls.branch,
        enrollmentNumber: generateEnrollmentNumber('SCH', studentIndex++),
        dateOfBirth: new Date(2008 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        gender: Math.random() > 0.5 ? 'Male' : 'Female',
        bloodGroup: randomElement(bloodGroups),
        address: `${Math.floor(Math.random() * 999) + 1}, Street ${Math.floor(Math.random() * 99) + 1}, City`,
        parentName: `${parentFirstName} ${lastName}`,
        parentEmail: generateEmail(parentFirstName, lastName, 'parent.com'),
        parentPhone: generatePhone(),
        parentRelation: Math.random() > 0.5 ? 'Father' : 'Mother',
        campus: SCHOOL_CAMPUS_ID,
        organizationId: ORG_ID,
        isVerified: true,
        isActive: true
      };
      
      students.push(student);
    }
  }
  
  const createdStudents = await Student.insertMany(students);
  console.log(`✅ Created ${createdStudents.length} students`);

  // 5. Update classes with student references
  console.log('🔗 Linking students to classes...');
  for (const cls of createdClasses) {
    const classStudents = createdStudents.filter(
      (s: any) => s.class.toString() === cls._id.toString()
    );
    await Class.findByIdAndUpdate(cls._id, {
      students: classStudents.map((s: any) => s._id)
    });
  }
  console.log('✅ Linked students to classes');

  console.log(`\n✨ School Campus Summary:`);
  console.log(`   - Divisions: ${divisions.length}`);
  console.log(`   - Teachers: ${createdTeachers.length}`);
  console.log(`   - Classes: ${createdClasses.length}`);
  console.log(`   - Students: ${createdStudents.length}`);
}

async function seedCollegeData() {
  console.log('\n🎓 Seeding College Campus Data...');
  
  // 1. Create Departments (Courses)
  console.log('📚 Creating departments...');
  const departments = await Course.insertMany([
    {
      name: 'Computer Science Engineering',
      code: 'CSE',
      description: 'Computer Science and Engineering Department',
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      isActive: true
    },
    {
      name: 'Electronics Engineering',
      code: 'ECE',
      description: 'Electronics and Communication Engineering',
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      isActive: true
    },
    {
      name: 'Mechanical Engineering',
      code: 'MECH',
      description: 'Mechanical Engineering Department',
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      isActive: true
    },
    {
      name: 'Civil Engineering',
      code: 'CIVIL',
      description: 'Civil Engineering Department',
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      isActive: true
    }
  ]);
  console.log(`✅ Created ${departments.length} departments`);

  // 2. Create Branches
  console.log('📁 Creating branches...');
  const branches = await Branch.insertMany([
    {
      branchName: 'Computer Science',
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      createdBy: ADMIN_USER_ID,
      isActive: true
    },
    {
      branchName: 'Electronics',
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      createdBy: ADMIN_USER_ID,
      isActive: true
    },
    {
      branchName: 'Mechanical',
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      createdBy: ADMIN_USER_ID,
      isActive: true
    },
    {
      branchName: 'Civil',
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      createdBy: ADMIN_USER_ID,
      isActive: true
    }
  ]);
  console.log(`✅ Created ${branches.length} branches`);

  // 3. Create Teachers/Professors
  console.log('👨‍🏫 Creating professors...');
  const teachers: any[] = [];
  for (let i = 0; i < 28; i++) {
    const firstName = randomElement(firstNames);
    const lastName = randomElement(lastNames);
    teachers.push({
      name: `Dr. ${firstName} ${lastName}`,
      user: new mongoose.Types.ObjectId(), // Dummy user ID
      email: generateEmail(firstName, lastName, 'college.edu'),
      phone: generatePhone(),
      subject: randomElement(collegeSubjects),
      qualification: randomElement(['M.Tech', 'PhD', 'M.E', 'M.Sc', 'MBA']),
      experience: Math.floor(Math.random() * 25) + 3,
      salary: Math.floor(Math.random() * 50000) + 60000,
      campus: COLLEGE_CAMPUS_ID,
      organizationId: ORG_ID,
      isActive: true
    });
  }
  const createdTeachers = await Teacher.insertMany(teachers);
  console.log(`✅ Created ${createdTeachers.length} professors`);

  // 4. Create Classes (4 years × 4 branches = 16 classes)
  console.log('🎓 Creating classes...');
  const classes: any[] = [];
  
  for (let year = 1; year <= 4; year++) {
    for (let i = 0; i < branches.length; i++) {
      const branch = branches[i];
      const department = departments[i];
      
      classes.push({
        name: `Year ${year}`,
        branch: branch._id,
        department: department._id,
        classTeacher: randomElement(createdTeachers)._id,
        room: `Hall ${Math.floor(Math.random() * 30) + 1}`,
        maxCapacity: 60,
        students: [],
        campus: COLLEGE_CAMPUS_ID,
        organizationId: ORG_ID,
        isActive: true
      });
    }
  }
  
  const createdClasses = await Class.insertMany(classes);
  console.log(`✅ Created ${createdClasses.length} classes`);

  // Update departments with HOD
  console.log('🔗 Assigning HODs to departments...');
  for (let i = 0; i < departments.length; i++) {
    await Course.findByIdAndUpdate(departments[i]._id, {
      hod: createdTeachers[i]._id
    });
  }
  console.log('✅ Assigned HODs');

  // 5. Create Students
  console.log('👨‍🎓 Creating students...');
  const students: any[] = [];
  let studentIndex = 2000;
  
  for (const cls of createdClasses) {
    // 25-30 students per class
    const studentsPerClass = Math.floor(Math.random() * 6) + 25;
    
    for (let i = 0; i < studentsPerClass; i++) {
      const firstName = randomElement(firstNames);
      const lastName = randomElement(lastNames);
      const parentFirstName = randomElement(parentFirstNames);
      
      students.push({
        name: `${firstName} ${lastName}`,
        email: generateEmail(firstName, lastName, 'student.college.edu'),
        phone: generatePhone(),
        grade: cls.name,
        class: cls._id,
        branch: cls.branch,
        department: cls.department,
        enrollmentNumber: generateEnrollmentNumber('CLG', studentIndex++),
        dateOfBirth: new Date(1998 + Math.floor(Math.random() * 6), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        gender: Math.random() > 0.5 ? 'Male' : 'Female',
        bloodGroup: randomElement(bloodGroups),
        address: `${Math.floor(Math.random() * 999) + 1}, Area ${Math.floor(Math.random() * 99) + 1}, City`,
        parentName: `${parentFirstName} ${lastName}`,
        parentEmail: generateEmail(parentFirstName, lastName, 'parent.com'),
        parentPhone: generatePhone(),
        parentRelation: Math.random() > 0.5 ? 'Father' : 'Mother',
        campus: COLLEGE_CAMPUS_ID,
        organizationId: ORG_ID,
        isVerified: true,
        isActive: true
      });
    }
  }
  
  const createdStudents = await Student.insertMany(students);
  console.log(`✅ Created ${createdStudents.length} students`);

  // 6. Update classes with student references
  console.log('🔗 Linking students to classes...');
  for (const cls of createdClasses) {
    const classStudents = createdStudents.filter(
      (s: any) => s.class.toString() === cls._id.toString()
    );
    await Class.findByIdAndUpdate(cls._id, {
      students: classStudents.map((s: any) => s._id)
    });
  }
  console.log('✅ Linked students to classes');

  console.log(`\n✨ College Campus Summary:`);
  console.log(`   - Branches: ${branches.length}`);
  console.log(`   - Departments: ${departments.length}`);
  console.log(`   - Professors: ${createdTeachers.length}`);
  console.log(`   - Classes: ${createdClasses.length}`);
  console.log(`   - Students: ${createdStudents.length}`);
}

async function main() {
  console.log('🚀 Starting Dummy Data Seed Script...\n');
  console.log(`Organization ID: ${ORG_ID}`);
  console.log(`School Campus ID: ${SCHOOL_CAMPUS_ID}`);
  console.log(`College Campus ID: ${COLLEGE_CAMPUS_ID}`);
  
  await connectDB();
  await clearExistingData();
  
  await seedSchoolData();
  await seedCollegeData();
  
  console.log('\n✅ All dummy data seeded successfully!');
  console.log('\n📊 Total Summary:');
  
  const totalBranches = await Branch.countDocuments({ organizationId: ORG_ID });
  const totalDepartments = await Course.countDocuments({ organizationId: ORG_ID });
  const totalTeachers = await Teacher.countDocuments({ organizationId: ORG_ID });
  const totalClasses = await Class.countDocuments({ organizationId: ORG_ID });
  const totalStudents = await Student.countDocuments({ organizationId: ORG_ID });
  
  console.log(`   - Total Branches/Divisions: ${totalBranches}`);
  console.log(`   - Total Departments: ${totalDepartments}`);
  console.log(`   - Total Teachers/Professors: ${totalTeachers}`);
  console.log(`   - Total Classes: ${totalClasses}`);
  console.log(`   - Total Students: ${totalStudents}`);
  
  await mongoose.disconnect();
  console.log('\n✅ Disconnected from MongoDB');
  process.exit(0);
}

main().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});
