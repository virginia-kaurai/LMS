import { Stat, Table, Title } from './ui'
import { useState,useEffect } from 'react'

import { Link } from 'react-router-dom'
import axios from 'axios'
import { useParams } from 'react-router-dom'

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const box = 'w-16 rounded-md border border-navy/20 px-2 py-1 text-right'
const button = 'mt-4 rounded-md bg-gold px-5 py-2 font-semibold text-navy hover:brightness-95'
const students = ['Brian Otieno', 'Grace Wanjiku', 'Naomi Chebet', 'Mercy Auma']

export function Dashboard() {
  return (
    <>
      <Title sub="Your day at a glance">Dashboard</Title>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="My classes" value="3" />
        <Stat label="Students" value="98" />
        <Stat label="Marks to enter" value="2" />
      </div>
    </>
  )
}

export function MyClasses() {

const [classes,setClasses]=useState([]);
const [error, setError] = useState("");

useEffect(()=>{


  const fetchClasses = async()=>{
    try{
      const response = await axios.get(`${API}/academics/teachers/classes/`,{
        withCredentials:true,
        headers: {Authorization: `Bearer ${localStorage.getItem("access")}`}
          }
        );

        setClasses(
          response.data.results || response.data
        );

      } catch (err) {
        console.error(err);
        setError("Could not load your classes.");
      }
    };

    fetchClasses();
  }, []);

  const stats = [
    { label: "My classes", value: classes?.length ?? 0 },
  ];



  return (
    <>
      <Title sub="Classes assigned to you">My Classes</Title>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Stat key={index} label={stat.label} value={stat.value} />
        ))}
      </div>

      <Table
        columns={['Class', 'Subjects', 'Students', 'Action']}
        rows={classes.map((c) => [
          c.name,
          c.subjects.join(", "),
          c.student_count,
          <Link to={`/teacher/classes/${c.id}`} className="text-sm text-gray-600 hover:text-[#AF5B66]">
            View students
          </Link>,
        ])}
      />
    </>
     
  )
}

export function Grades() {
  return (
    <>
      <Title sub="Form 3 West · Mathematics">Grades</Title>
      <form onSubmit={(e) => e.preventDefault()} className="rounded-lg border border-navy/10 bg-white p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="pb-2 font-medium">Student</th>
                <th className="pb-2 font-medium">Test 1 /30</th>
                <th className="pb-2 font-medium">Test 2 /30</th>
                <th className="pb-2 font-medium">Exam /40</th>
              </tr>
            </thead>
            <tbody>
              {students.map((name) => (
                <tr key={name} className="border-t border-navy/10">
                  <td className="py-2">{name}</td>
                  <td><input type="number" min="0" max="30" defaultValue="20" className={box} /></td>
                  <td><input type="number" min="0" max="30" defaultValue="20" className={box} /></td>
                  <td><input type="number" min="0" max="40" defaultValue="28" className={box} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className={button}>Save grades</button>
      </form>
    </>
  )
}


export function Units() {
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState("");


  useEffect(() => {
    const fetchUnits = async () => {
      try {
        const response = await axios.get(
          `${API}/units/unitslist/`,
          {
            withCredentials: true,
            headers: {Authorization: `Bearer ${localStorage.getItem("access")}`}
          }
        );

        setClasses(
          response.data.results || response.data
        );

      } catch (err) {
        console.error(err);
        setError("Could not load your subjects.");
      }
    };

    fetchUnits();
  }, []);

  const units = [...new Set(classes.flatMap((c) => c.units))];

  return (
    <>
      <Title sub="What you teach and to which classes">My Subjects</Title>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">
          {error}
        </div>
      )}

      <Table
        columns={['Units', 'Classes']}
        rows={subjects.map((unit) => [
          unit,
          classes.filter((c) => c.subjects.includes(unit)).map((c) => c.name).join(", "),
        ])}
      />
    </>
  );
}


export function Attendance() {
  return (
    <>
      <Title sub="Form 2 East · today's register">Attendance</Title>
      <form onSubmit={(e) => e.preventDefault()} className="max-w-xl rounded-lg border border-navy/10 bg-white p-5 shadow-sm">
        <ul className="divide-y divide-navy/10">
          {students.map((name) => (
            <li key={name}>
              <label className="flex items-center justify-between py-3 text-sm">
                {name}
                <span className="flex items-center gap-2 text-slate-500">
                  Present
                  <input type="checkbox" defaultChecked className="h-4 w-4 accent-[#10285a]" />
                </span>
              </label>
            </li>
          ))}
        </ul>
        <button className={button}>Submit register</button>
      </form>
    </>
  )
}



export function Examinations(){

  return(

<div className="bg-white p-5 rounded-lg shadow-sm">
  <h3 className="text-lg font-semibold mb-4">Performance Overview</h3>
  <p className="text-slate-600">Here you can view the performance metrics for your classes.</p>
</div>

  );
}


export function ReadingMaterials(){

  return(

<div className="bg-white p-5 rounded-lg shadow-sm">
  <h3 className="text-lg font-semibold mb-4">Reading Materials</h3>
  <p className="text-slate-600">Here you can view the reading materials for your classes.</p>
</div>

  );
}
export function Timetable(){

  return(

<div className="bg-white p-5 rounded-lg shadow-sm">
  <h3 className="text-lg font-semibold mb-4">Timetable</h3>
  <p className="text-slate-600">Here you can view the timetable for your classes.</p>
</div>

  );
}
export function Profile(){

  return(

<div className="bg-white p-5 rounded-lg shadow-sm">
  <h3 className="text-lg font-semibold mb-4">Profile</h3>
  <p className="text-slate-600">Here you can view your profile information.</p>
</div>

  );
}

export function TeacherStudents() {
  const { classId } = useParams();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");


  const { studentId } = useParams();
  const [student, setStudent] = useState({});
 


  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await axios.get(
          `${API}/academics/teachers/studentdetail/<int:pk>/${studentId}/`,
          {
            withCredentials: true,
            headers: {Authorization: `Bearer ${localStorage.getItem("access")}`}
          }
        );
        setStudent(response.data);
      } catch (err) {
        console.error(err);
        setError("Could not load this student.");
      }
    };

    fetchStudent();
  }, [studentId]);

  // Fetch students from Django
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get(
          classId
            ? `${API}/academics/teachers/students/class/${classId}/`
            : `${API}/academics/Allstudents/`,
          {
            withCredentials: true,
            headers: {Authorization: `Bearer ${localStorage.getItem("access")}`}
          }
        );

        setStudents(
          response.data.results || response.data
        );

      } catch (err) {
        console.error(err);
        setError("Could not load students.");
      }
    };

    fetchStudents();
  }, [classId]);

  const filteredStudents = students.filter((student) => {
    const text = `${student.first_name} ${student.last_name} ${student.login_id}`;
    return text.toLowerCase().includes(search.trim().toLowerCase());
  });

  const inputStyle =
    "w-full border border-gray-300 rounded-md px-3 py-2 outline-none focus:border-[#C99D4E]";

  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <>
      <Title sub={`Total students: ${students.length}`}>Students</Title>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="mb-4">
        <label className={labelStyle}>Search Students</label>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name or admission number"
          className={inputStyle}
        />
      </div>

      <Table
        columns={['Adm. no.', 'Name', 'Action']}
        rows={filteredStudents.map((student) => [
          student.login_id,
          `${student.first_name} ${student.last_name}`,
          <Link to={`/teacher/students/${student.id}`} className="text-sm text-gray-600 hover:text-[#AF5B66]">
            View
          </Link>,
        ])}
      />
       <Title sub={`Total students: ${students.length}`}>Students</Title>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="mb-4">
        <label className={labelStyle}>Search Students</label>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name or admission number"
          className={inputStyle}
        />
      </div>

      <Table
        columns={['Adm. no.', 'Name', 'Action']}
        rows={filteredStudents.map((student) => [
          student.login_id,
          `${student.first_name} ${student.last_name}`,
          <Link to={`/teacher/students/${student.id}`} className="text-sm text-gray-600 hover:text-[#AF5B66]">
            View
          </Link>,
        ])}
      />
    </>
  );
}


export function TeacherStudentDetails() {
  const { studentId } = useParams();
  const [student, setStudent] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await axios.get(
          `${API}/academics/teacher/students/${studentId}/`,
          {
            withCredentials: true,
            headers: {Authorization: `Bearer ${localStorage.getItem("access")}`}
          }
        );
        setStudent(response.data);
      } catch (err) {
        console.error(err);
        setError("Could not load this student.");
      }
    };

    fetchStudent();
  }, [studentId]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm p-6">

        <Link
          to="/teacher/students"
          className="text-sm text-gray-600 hover:text-[#AF5B66]"
        >
          ← Back to Students
        </Link>

        <h2 className="text-2xl font-semibold text-[#3E1E1E] mt-4 mb-6">
          Student Details
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div>
            <p className="block text-sm font-medium text-gray-700 mb-1">First Name</p>
            <p className="w-full border border-gray-300 rounded-md px-3 py-2">{student.first_name}</p>
          </div>

          <div>
            <p className="block text-sm font-medium text-gray-700 mb-1">Last Name</p>
            <p className="w-full border border-gray-300 rounded-md px-3 py-2">{student.last_name}</p>
          </div>

          <div>
            <p className="block text-sm font-medium text-gray-700 mb-1">Admission Number</p>
            <p className="w-full border border-gray-300 rounded-md px-3 py-2">{student.login_id}</p>
          </div>

          <div>
            <p className="block text-sm font-medium text-gray-700 mb-1">Email</p>
            <p className="w-full border border-gray-300 rounded-md px-3 py-2">{student.email}</p>
          </div>

          <div>
            <p className="block text-sm font-medium text-gray-700 mb-1">Class</p>
            <p className="w-full border border-gray-300 rounded-md px-3 py-2">{student.class_name}</p>
          </div>

          <div>
            <p className="block text-sm font-medium text-gray-700 mb-1">Admission Year</p>
            <p className="w-full border border-gray-300 rounded-md px-3 py-2">{student.admission_year}</p>
          </div>

        </div>
      </div>
    </div>
    
  );
}
