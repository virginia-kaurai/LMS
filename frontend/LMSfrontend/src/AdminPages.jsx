import { Stat, Table, Title } from './ui'

import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const input = 'mt-1 w-full rounded-md border border-navy/20 px-3 py-2 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40'
const button = 'rounded-md bg-gold px-5 py-2 font-semibold text-navy hover:brightness-95'

export function Dashboard() {

  const [success, setSuccess] = useState('');
  const [department,setDepartment]=useState([])
  const [recentActivity, setRecentActivity] = useState([]);
  const[students,setStudents]=useState([])
  const[teachers,setTeachers]=useState([])
  const[subjects,setSubjects]=useState([])
  const[formData,setformData]=useState({

    department:"",
    name:"",
    code:"",
    order:0,
    passmark:0
  })


const handleChange = (e) => {
    setformData({
        ...formData,
        [e.target.name]: e.target.value
    });
};


const fetchDepartments = async (e) =>{

  try{
  const response = await axios.get(`${API}/academics/departmentslist/`,

  );

  setDepartment(response.data);
  }catch(error){
    console.log(error);
  }
};

useEffect(() => {
  fetchDepartments();
},[]);



useEffect(() =>{
  const fetchData = async ()=>{
    try{
      const [studentsRes,teachersRes,subjectRes] = await Promise.all([
        axios.get(`${API}/academics/Allstudents/`,{withCredentials:true}),
        axios.get(`${API}/accounts/totallecturers/`,{withCredentials:true}),
        axios.get(`${API}/units/totalunits/`,{withCredentials:true})
      ]);
      
      setStudents(studentsRes.data);
      setTeachers(teachersRes.data);
      setSubjects(subjectRes.data);
    }
    catch(error){
      console.log(error);
    }
  }
  fetchData();
},[]);
const stats = [
    { label: "Students", value: students?.length ?? 0 },
    { label: "Teachers", value: teachers?.length ?? 0 },
    { label: "Subjects", value: subjects?.length ?? 0 },
    { label: "Fees collected", value: "78%" },
  ];


  useEffect(() => {
  axios
    .get(`${API}/academics/recentactivity/`, {   // use your real URL
      withCredentials: true,
      headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
    })
    .then((res) => setRecentActivity(res.data.results || res.data))
    .catch((err) => console.log(err));
}, []);


const toRow = (a) => ({
  id: a.id,
  title: a.description,
  subtitle: `by ${a.performed_by_name}`,
  tag: new Date(a.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  }),
});

const rows = recentActivity.map(toRow);

const handleSubmit = async (e) => {
 
  e.preventDefault();
   setSuccess('');

  try{
    await axios.post(`${API}/academics/admin/create/programme/`,
      formData,
      { withCredentials: true,
        headers: {Authorization: `Bearer ${localStorage.getItem("access")}`}
      }
    );

    setSuccess("Programme added successfully!");
    setformData({
      department:"",
    name:"",
    code:"",
    order:0,
    passmark:0
    });

  }
  catch(error){
    console.log(error)
  }
}
  return (
    <>
      <Title sub="Overview of the school">Dashboard</Title>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Stat key={index} label={stat.label} value={stat.value} />
        ))}
      </div>




      <h1>adding a new programme </h1>


  {success && (
    <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
        {success}
    </div>
)}    
<form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">

    <h2 className="text-xl font-semibold text-gray-800">
        Add Programme
    </h2>

    {/* Programme name */}
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
            Programme Name
        </label>

        <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Computer Science"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
        />
    </div>

    {/* Programme code */}
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
            Programme Code
        </label>

        <input
            type="text"
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="BCS001"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
        />
    </div>

    {/* Programme passmark */}
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
            Programme Passmark
        </label>

        <input
            type="number"
            name="passmark"
            value={formData.passmark}
            onChange={handleChange}
            placeholder="50"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
        />
    </div>

    {/* Department dropdown */}
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
            Department
        </label>

        <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg p-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
        >
            <option value="">Select Department</option>

            {department.map((department) => (
                <option key={department.id} value={department.id}>
                    {department.name}
                </option>
            ))}

        </select>
    </div>

    <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium"
    >
        Add Programme
    </button>

</form>

<div className="mt-8 rounded-2xl bg-white p-5 shadow-sm">
  <h2 className="border-b border-slate-200 pb-4 text-lg font-semibold text-slate-900">
    Recent Activity
  </h2>

  {rows.length === 0 ? (
    <p className="pt-4 text-sm text-slate-500">No recent activity</p>
  ) : (
    <ul className="space-y-4 pt-4">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center justify-between">
          <div>
            <p className="text-slate-800">{r.title}</p>
            {r.subtitle && <p className="text-xs text-slate-500">{r.subtitle}</p>}
          </div>
          {r.tag && (
            <span className="rounded-full bg-sky-100 px-3 py-0.5 text-xs text-sky-600">
              {r.tag}
            </span>
          )}
        </li>
      ))}
    </ul>
  )}
</div>


    </>
  )
}


    
         



export function Students() {
  const navigate = useNavigate();
  const[success,setSuccess]=useState('');
  const [departments, setDepartments] = useState([]);
  const [programmes, setProgrammes] = useState([]);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
   login_id: "",
    department: "",
    programme: "",
    current_year: "",
    admission_year: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch departments and programmes from Django
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [departmentRes, programmeRes] = await Promise.all([
          
          axios.get(`${API}/academics/departmentslist/`, {
            withCredentials: true
          }),
          axios.get(`${API}/academics/programmelist/`, {
            withCredentials: true
          })
        ]);
         console.log("programmes:", programmeRes.data); 
        setDepartments(
          departmentRes.data.results || departmentRes.data
        );

        setProgrammes(
          programmeRes.data.results || programmeRes.data
        );

      } catch (err) {
        console.error(err);
        setError("Could not load departments and programmes.");
      }
    };

    fetchData();
  }, []);

  // Handle changes in form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    // Clear programme when department changes
    if (name === "department") {
      setFormData((prev) => ({
        ...prev,
        department: value,
        programme: ""
      }));
    }
  };

  const filteredProgrammes = programmes.filter((programme) => {
  const deptId =
    programme.department?.id ?? programme.department_id ?? programme.department;
  return String(deptId) === String(formData.department);
});

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');

    setError("");
    setLoading(true);

    try {
      await axios.post(
        `${API}/accounts/admin/create/student/`,
        formData,
        {
          withCredentials: true,
         headers: {Authorization: `Bearer ${localStorage.getItem("access")}`}
        }
      );

     
    
      setSuccess('Student Added Successfully');

    } catch (err) {
      console.error(err);

      const errorData = err.response?.data;

      setError(
        typeof errorData === "string"
          ? errorData
          : errorData
            ? JSON.stringify(errorData)
            : "Failed to add student. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full border border-gray-300 rounded-md px-3 py-2 outline-none focus:border-[#C99D4E]";

  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";

  console.log("programmes:", programmes);
console.log("selected department:", formData.department);

  return (


    <>

         <div>
          <label>Search Students</label>
          <input></input>






        </div>
      <div className="min-h-screen bg-gray-100 p-6">

        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm p-6">

          <Link
            to="/admin/students"
            className="text-sm text-gray-600 hover:text-[#AF5B66]"
          >
            ← Back to Students
          </Link>

          <h2 className="text-2xl font-semibold text-[#3E1E1E] mt-4 mb-6">
            Add Student
          </h2>

          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">
              {error}
            </div>
          )}




{success && (
    <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
        {success}
    </div>
)}   
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className={labelStyle}>First Name</label>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Login ID</label>
                <input
                  type="text"
                  name="login_id"
                  value={formData.login_id}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label className={labelStyle}>Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                >
                  <option value="">Select Department</option>

                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelStyle}>Programme</label>
                <select
                  name="programme"
                  value={formData.programme}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                  
                >
                  <option value="">Select Programme</option>

                  {programmes.map((programme) => (
  <option key={programme.id} value={programme.id}>
    {programme.name}
  </option>
))}
                </select>
              </div>

              <div>
                <label className={labelStyle}>Current Year</label>
                <select
                  name="current_year"
                  value={formData.current_year}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                >
                  <option value="">Select Year</option>
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                  <option value="3">Year 3</option>
                  <option value="4">Year 4</option>
                  <option value="5">Year 5</option>
                </select>
              </div>

              <div>
                <label className={labelStyle}>Admission Year</label>
                <input
                  type="number"
                  name="admission_year"
                  value={formData.admission_year}
                  onChange={handleChange}
                  className={inputStyle}
                  placeholder="e.g. 2026"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelStyle}>Temporary Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-[#3E1E1E] text-white px-6 py-2 rounded-md hover:bg-[#AF5B66] disabled:opacity-50"
            >
              {loading ? "Adding Student..." : "Add Student"}
            </button>

          </form>
        </div>

      </div>



      <Title sub="All enrolled students">Students</Title>
      <Table
        columns={['Adm. no.', 'Name', 'Class', 'Status']}
        rows={[
          ['ST001', 'Brian Otieno', 'Form 2 East', 'Active'],
          ['ST002', 'Grace Wanjiku', 'Form 4 North', 'Active'],
          ['ST003', 'Naomi Chebet', 'Form 3 West', 'Active'],
          ['ST004', 'Kevin Barasa', 'Form 1 East', 'Suspended'],
        ]}
      />
    </>
  );
}






 export function Teachers() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    login_id: "",
    department: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch departments from Django
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await axios.get(
          `${API}/academics/departmentslist/`,
          {
             withCredentials: true,
            headers: {Authorization: `Bearer ${localStorage.getItem("access")}`}
          }
        );

        setDepartments(
          response.data.results || response.data
        );

      } catch (err) {
        console.error(err);
        setError("Could not load departments.");
      }
    };

    fetchDepartments();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Submit lecturer details to Django
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await axios.post(
        `${API}/accounts/admin/create/lecturer/`,
        formData,
       {
         withCredentials: true,
        headers :{Authorization: `Bearer ${localStorage.getItem("access")}`}
       }
      );

     setSuccess('Lecturer Added Successfully');
    } catch (err) {
      console.error(err);

      const errorData = err.response?.data;

      setError(
        typeof errorData === "string"
          ? errorData
          : errorData
            ? JSON.stringify(errorData)
            : "Failed to add lecturer. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full border border-gray-300 rounded-md px-3 py-2 outline-none focus:border-[#C99D4E]";

  const labelStyle = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm p-6">

        <Link
          to="/admin/lecturers"
          className="text-sm text-gray-600 hover:text-[#AF5B66]"
        >
          ← Back to Lecturers
        </Link>

        <h2 className="text-2xl font-semibold text-[#3E1E1E] mt-4 mb-6">
          Add Lecturer
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">
            {error}
          </div>
        )}



        {success && (
    <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
        {success}
    </div>
)}   

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label className={labelStyle}>First Name</label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label className={labelStyle}>Last Name</label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label className={labelStyle}>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label className={labelStyle}>Login ID</label>
              <input
                type="text"
                name="login_id"
                value={formData.login_id}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label className={labelStyle}>Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={inputStyle}
                required
              >
                <option value="">Select Department</option>

                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelStyle}>Temporary Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-[#3E1E1E] text-white px-6 py-2 rounded-md hover:bg-[#AF5B66] disabled:opacity-50"
          >
            {loading ? "Adding Lecturer..." : "Add Lecturer"}
          </button>

        </form>
      </div>
    </div>
  );
}


export function Classes() {
  return (
    <>
      <Title sub="Streams, class teachers and rooms">Classes</Title>
      <Table
        columns={['Class', 'Class teacher', 'Students', 'Room']}
        rows={[
          ['Form 1 East', 'Samuel Omondi', 54, 'Room 1'],
          ['Form 2 East', 'Faith Achieng', 53, 'Room 4'],
          ['Form 3 West', 'Peter Kiprono', 50, 'Room 7'],
          ['Form 4 North', 'Lucy Nyaboke', 51, 'Room 8'],
        ]}
      />
    </>
  )
}

export function Subjects() {
  return (
    <>
      <Title sub="What is taught and who teaches it">Subjects</Title>
      <Table
        columns={['Code', 'Subject', 'Teacher']}
        rows={[
          ['MAT', 'Mathematics', 'Faith Achieng'],
          ['ENG', 'English', 'Lucy Nyaboke'],
          ['KIS', 'Kiswahili', 'John Mutua'],
          ['CHE', 'Chemistry', 'Peter Kiprono'],
        ]}
      />
    </>
  )
}

export function Exams() {
  return (
    <>
      <Title sub="Exam schedule for the term">Exams</Title>
      <Table
        columns={['Exam', 'Starts', 'Ends', 'Status']}
        rows={[
          ['Opening Test', '14 Sep', '18 Sep', 'Done'],
          ['Mid-term Exam', '19 Oct', '23 Oct', 'Done'],
          ['End of Term Exam', '16 Nov', '25 Nov', 'Ongoing'],
          ['Form 4 Mock', '7 Dec', '11 Dec', 'Upcoming'],
        ]}
      />
    </>
  )
}

export function Results() {
  return (
    <>
      <Title sub="Mid-term Exam, Form 4 North">Results</Title>
      <Table
        columns={['Position', 'Student', 'Mean', 'Grade']}
        rows={[
          [1, 'Grace Wanjiku', '86%', 'A'],
          [2, 'Naomi Chebet', '78%', 'B'],
          [3, 'Brian Otieno', '66%', 'C'],
          [4, 'Mercy Auma', '54%', 'D'],
        ]}
      />
    </>
  )
}

export function Fees() {
  return (
    <>
      <Title sub="Term 3 billing and balances (KES)">Fees</Title>
      <Table
        columns={['Student', 'Class', 'Billed', 'Paid', 'Balance']}
        rows={[
          ['Brian Otieno', 'Form 2 East', '42,000', '42,000', '0'],
          ['Grace Wanjiku', 'Form 4 North', '48,000', '30,000', '18,000'],
          ['Naomi Chebet', 'Form 3 West', '46,000', '46,000', '0'],
          ['Kevin Barasa', 'Form 1 East', '42,000', '0', '42,000'],
        ]}
      />
    </>
  )
}

export function Settings() {
  return (
    <>
      <Title sub="School details and term dates">Settings</Title>
      <form onSubmit={(e) => e.preventDefault()} className="max-w-xl space-y-4 rounded-lg border border-navy/10 bg-white p-5 shadow-sm">
        <label className="block text-sm text-slate-600">
          School name
          <input defaultValue="Your School" className={input} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-slate-600">
            Term opens
            <input type="date" defaultValue="2026-09-01" className={input} />
          </label>
          <label className="block text-sm text-slate-600">
            Term closes
            <input type="date" defaultValue="2026-11-27" className={input} />
          </label>
        </div>
        <button className={button}>Save settings</button>
      </form>
    </>
  )
}



const API2 = "http://127.0.0.1:8000/academics"; // your Django URL

export function Promotion() {
  const [programmes, setProgrammes] = useState([]);
  const [year, setYear] = useState("2025/2026");
  const [programmeId, setProgrammeId] = useState("");
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
  };

  // load programmes for the dropdown
  useEffect(() => {
    axios
      .get('http://127.0.0.1:8000/academics/programmelist/', config)
      .then((res) => {
        setProgrammes(res.data);
        if (res.data.length > 0) setProgrammeId(res.data[0].id);
      })
      .catch((err) => console.log(err));
  }, []);

  const selected = programmes.find((p) => p.id == programmeId);

  const previewPromotion = async () => {
    setMessage("");
    try {
      const res = await axios.post(
        `${API2}/promotion/preview/`,
        { academic_year: year, programme: programmeId },
        config
      );
      setPreview(res.data);
    } catch (err) {
      setMessage(err.response?.data?.error || "Something went wrong");
    }
  };

  const confirmPromotion = async () => {
    if (!window.confirm("Confirm promotion? This cannot be undone.")) return;

    try {
      const res = await axios.post(
        `${API2}/promotion/execute/`,
        { academic_year: year, programme: programmeId },
        config
      );
      setMessage(res.data.message);
      setPreview(null);
    } catch (err) {
      setMessage(err.response?.data?.error || "Something went wrong");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow">
      <h1 className="text-xl font-bold mb-4">Student Promotion</h1>

      <label className="block text-xs font-semibold text-gray-500">ACADEMIC YEAR</label>
      <input
        className="w-full border rounded p-2 mb-3"
        value={year}
        onChange={(e) => {
          setYear(e.target.value);
          setPreview(null);
        }}
      />

      <label className="block text-xs font-semibold text-gray-500">CURRENT PROGRAMME</label>
      <select
        className="w-full border rounded p-2 mb-3"
        value={programmeId}
        onChange={(e) => {
          setProgrammeId(e.target.value);
          setPreview(null);
        }}
      >
        {programmes.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      <label className="block text-xs font-semibold text-gray-500">NEXT PROGRAMME</label>
      <input
        className="w-full border rounded p-2 mb-4 bg-gray-100"
        value={selected?.next_programme || "Graduation"}
        readOnly
      />

      <button
        onClick={previewPromotion}
        className="w-full bg-gray-200 hover:bg-gray-300 rounded p-2 mb-4"
      >
        Preview Promotion
      </button>

      {message && <p className="text-green-700 mb-4">{message}</p>}

      {preview && (
        <div>
          <h2 className="font-semibold mb-2">Promotion preview</h2>
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-gray-100 rounded p-3">
              <p className="text-xs text-gray-500">Promoted</p>
              <p className="text-2xl font-bold">{preview.promoted}</p>
            </div>
            <div className="bg-gray-100 rounded p-3">
              <p className="text-xs text-gray-500">Repeated</p>
              <p className="text-2xl font-bold">{preview.repeated}</p>
            </div>
            <div className="bg-gray-100 rounded p-3">
              <p className="text-xs text-gray-500">Graduated</p>
              <p className="text-2xl font-bold">{preview.graduated}</p>
            </div>
            <div className="bg-gray-100 rounded p-3">
              <p className="text-xs text-gray-500">Pending review</p>
              <p className="text-2xl font-bold">{preview.pending}</p>
            </div>
          </div>

          <button
            onClick={confirmPromotion}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded p-2"
          >
            Confirm Promotion
          </button>
        </div>
      )}
    </div>
  );
}


export function AssignClasses(){
const [lecturers, setLecturers] = useState([]);
const [units, setUnits] = useState([]);
const [classrooms, setClassrooms] = useState([]);



//function to fetch data to be used on creating an assignmnet
useEffect(() => {

const fetchAssignmentData =async () =>{

  try{

    const[lecturersRes, unitsRes, classroomRes]=
       await Promise.all([
         axios.get("/accounts/lecturers/"),
                    axios.get("/accounts/units/"),
                    axios.get("/accounts/classrooms/")
       ]);

       setLecturers(lecturersRes.data)
       setUnits(unitsRes.data)
       setClassrooms(classroomRes.data)


  }
  catch(error){

console.log(error)
  }
};


fetchAssignmentData();
} ,[])


//function to handle the submission of data from the form




  return(

    <>
    <h1>adding a class Assignmnet</h1>
    <form>

    </form>
    
    </>
  )
}