# Dummy Data Seed Script

This script generates comprehensive dummy data for both School and College campuses with all relationships properly linked.

## What It Creates

### School Campus (ID: 699a92ab90f59ecd9029e0a6)
- **4 Divisions**: Division A, B, C, D
- **25 Teachers**: With various subjects (Math, Science, English, etc.)
- **60 Classes**: Nursery, LKG, UKG, Class 1-12 (each with 4 divisions)
- **480+ Students**: 8-10 students per class, properly linked

### College Campus (ID: 699a8e8287e4e9ede7507e54)
- **4 Branches**: Computer Science, Electronics, Mechanical, Civil
- **4 Departments**: CSE, ECE, MECH, CIVIL (with HODs assigned)
- **28 Professors**: With advanced qualifications (M.Tech, PhD)
- **16 Classes**: Year 1-4 for each branch
- **440+ Students**: 25-30 students per class, properly linked

## Total Data Generated
- **8 Branches/Divisions**
- **4 Departments**
- **53 Teachers/Professors**
- **76 Classes**
- **920+ Students**

## Features

✅ **Proper Linking**: All data is properly linked with foreign keys
- Students → Classes → Branches/Departments
- Classes → Teachers
- Departments → HODs (Head of Departments)

✅ **Realistic Data**: 
- Indian names for students, teachers, and parents
- Valid email addresses
- Phone numbers
- Enrollment numbers
- Blood groups, addresses, and more

✅ **Different Data**: School and college have completely different datasets

## How to Run

### Prerequisites
Make sure MongoDB is running and the `.env` file is configured with the correct database connection.

### Run the Script

```bash
# Using pnpm
pnpm seed

# Or using npm
npm run seed

# Or directly
npx ts-node src/scripts/seed-dummy-data.ts
```

## What Happens When You Run It

1. **Connects to MongoDB** using the connection string from your `.env` file
2. **Clears existing dummy data** for the specified organization and campuses
3. **Seeds School Campus**:
   - Creates divisions
   - Creates teachers
   - Creates classes with divisions assigned
   - Creates students and links them to classes
4. **Seeds College Campus**:
   - Creates departments
   - Creates branches
   - Creates professors and assigns HODs
   - Creates classes with branches and departments
   - Creates students and links them to classes
5. **Displays summary** of all created data
6. **Disconnects** from MongoDB

## Sample Output

```
🚀 Starting Dummy Data Seed Script...

Organization ID: 699a8de687e4e9ede7507e48
School Campus ID: 699a92ab90f59ecd9029e0a6
College Campus ID: 699a8e8287e4e9ede7507e54

✅ Connected to MongoDB

🗑️  Clearing existing dummy data...
✅ Cleared existing data

🏫 Seeding School Campus Data...
📁 Creating divisions...
✅ Created 4 divisions
👨‍🏫 Creating teachers...
✅ Created 25 teachers
🎓 Creating classes...
✅ Created 60 classes
👨‍🎓 Creating students...
✅ Created 489 students
🔗 Linking students to classes...
✅ Linked students to classes

✨ School Campus Summary:
   - Divisions: 4
   - Teachers: 25
   - Classes: 60
   - Students: 489

🎓 Seeding College Campus Data...
📚 Creating departments...
✅ Created 4 departments
📁 Creating branches...
✅ Created 4 branches
👨‍🏫 Creating professors...
✅ Created 28 professors
🎓 Creating classes...
✅ Created 16 classes
🔗 Assigning HODs to departments...
✅ Assigned HODs
👨‍🎓 Creating students...
✅ Created 446 students
🔗 Linking students to classes...
✅ Linked students to classes

✨ College Campus Summary:
   - Branches: 4
   - Departments: 4
   - Professors: 28
   - Classes: 16
   - Students: 446

✅ All dummy data seeded successfully!

📊 Total Summary:
   - Total Branches/Divisions: 8
   - Total Departments: 4
   - Total Teachers/Professors: 53
   - Total Classes: 76
   - Total Students: 935

✅ Disconnected from MongoDB
```

## Modifying the Script

You can customize the script by editing `src/scripts/seed-dummy-data.ts`:

- Change the number of students per class
- Modify name lists
- Add more subjects
- Adjust class structures
- Change enrollment number formats

## Important Notes

⚠️ **Warning**: This script will delete all existing data for the specified organization and campuses before seeding new data.

💡 **Tip**: The script generates random data, so each run will create slightly different datasets.

🔐 **Security**: The emails and phone numbers are dummy data and not real contact information.

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check your `.env` file for correct `MONGO_URI`
- Verify network connectivity

### TypeScript Errors
- Run `pnpm install` to ensure all dependencies are installed
- Make sure `ts-node` or `ts-node-dev` is in devDependencies

### Out of Memory
- If generating very large datasets, adjust the numbers in the script
- Increase Node.js memory: `NODE_OPTIONS=--max-old-space-size=4096 pnpm seed`
