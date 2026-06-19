import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

// Load .env.local manually for the standalone script
const envPath = path.resolve(process.cwd(), '.env.local');
let uri: string | null = null;

try {
  const env = fs.readFileSync(envPath, 'utf8');
  const match = env.match(/DATABASE_URL=["']?([^"'\n]+)["']?/);
  uri = match ? match[1] : null;
} catch (e) {
  console.warn("Could not read .env.local. Make sure you run this script from the project root.");
}

if (!uri) throw new Error("No DATABASE_URL found.");

const CourseSchema = new mongoose.Schema({}, { strict: false });
const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema);

const ALL_COURSES = [
  {
    title: "MERN Stack Architecture",
    instructor: "Marcus Vane",
    price: "₹15,999",
    rating: 4.9,
    students: "1.8k",
    category: "Engineering",
    image: "/images/mern_stack.jpg",
    description: "Deep-dive specialization designed by industry veterans."
  },
  {
    title: "Python DSA Masterclass",
    instructor: "David Park",
    price: "₹12,999",
    rating: 4.8,
    students: "2.1k",
    category: "Engineering",
    image: "/images/python_dsa.jpg",
    description: "Deep-dive specialization designed by industry veterans."
  },
  {
    title: "Modern React Patterns",
    instructor: "Sarah Chen",
    price: "₹11,499",
    rating: 4.9,
    students: "3.2k",
    category: "Engineering",
    image: "/images/react_patterns.jpg",
    description: "Deep-dive specialization designed by industry veterans."
  },
  {
    title: "Machine Learning (MLOps)",
    instructor: "Elena Rossi",
    price: "₹19,999",
    rating: 4.7,
    students: "950",
    category: "AI & Data",
    image: "/images/mlops.jpg",
    description: "Deep-dive specialization designed by industry veterans."
  },
  {
    title: "AWS Cloud Architecture",
    instructor: "Marcus Vane",
    price: "₹14,999",
    rating: 4.9,
    students: "1.2k",
    category: "Cloud",
    image: "/images/aws_cloud.jpg",
    description: "Deep-dive specialization designed by industry veterans."
  },
  {
    title: "Cybersecurity Essentials",
    instructor: "Sarah Chen",
    price: "₹12,499",
    rating: 4.8,
    students: "850",
    category: "Security",
    image: "/images/cybersecurity_essentials.jpg",
    description: "Deep-dive specialization designed by industry veterans."
  },
  {
    title: "DevOps & Kubernetes",
    instructor: "David Park",
    price: "₹16,999",
    rating: 4.9,
    students: "1.5k",
    category: "Infrastructure",
    image: "/images/devops_k8s.jpg",
    description: "Deep-dive specialization designed by industry veterans."
  },
  {
    title: "Technical Leadership",
    instructor: "Elena Rossi",
    price: "₹17,499",
    rating: 5.0,
    students: "600",
    category: "Leadership",
    image: "/images/leadership.jpg",
    description: "Deep-dive specialization designed by industry veterans."
  }
];

async function seed() {
  try {
    await mongoose.connect(uri!);
    console.log('Connected to DB');

    const result = await Course.insertMany(ALL_COURSES);
    console.log(`Seeded ${result.length} courses!`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
