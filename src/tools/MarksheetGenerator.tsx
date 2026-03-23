import { useState } from 'react';
import { GraduationCap, Download, Plus, Trash2, Calculator, Loader2, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { generatePdf } from '../utils/pdf';
import { useFirebase } from '../context/FirebaseContext';
import { recordDownload } from '../firebase';

// Tooltip Component
const Tooltip = ({ children, text }: { children: React.ReactNode, text: string }) => {
  return (
    <div className="relative group inline-block w-full">
      {children}
      <div className="absolute z-10 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-xs rounded py-1 px-2 -top-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap pointer-events-none">
        {text}
        <svg className="absolute text-slate-800 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255" xmlSpace="preserve"><polygon className="fill-current" points="0,0 127.5,127.5 255,0"/></svg>
      </div>
    </div>
  );
};

export default function MarksheetGenerator() {
  const { user } = useFirebase();
  const [isDownloading, setIsDownloading] = useState(false);
  const [details, setDetails] = useState({
    schoolName: 'UDAY NARAYAN SIKSHAN SANSTHAN',
    affiliation: 'Affiliated To : CBSE Board / Affiliation No : 2512A4S200',
    contact: 'Ph +91 8808498469, Email: info@yourschoolname.com',
    website: 'www.yourschoolwebsite.com',
    session: '2019-2020',
    class: '4',
    studentName: 'SHAHVEZ',
    motherName: 'MRS.HEENA',
    fatherName: 'MR. RAJBEER',
    address: 'NOIDA SECTOR 52, UTTAR-PRADESH',
    rollNo: 'N01',
    admissionNo: '122',
    dob: '24/09/2014',
    attendance: '0/160',
    photo: '',
    logo: ''
  });

  const [subjects, setSubjects] = useState([
    { name: 'HINDI', halfYearly: 50, total: 50, grandTotal: 50, max: 60, grade: 'A' },
    { name: 'ENGLISH', halfYearly: 48, total: 48, grandTotal: 48, max: 60, grade: 'B+' },
    { name: 'MATHS', halfYearly: 51, total: 51, grandTotal: 51, max: 60, grade: 'A' },
    { name: 'GK', halfYearly: 47, total: 47, grandTotal: 47, max: 60, grade: 'B+' },
    { name: 'ART', halfYearly: 59, total: 59, grandTotal: 59, max: 60, grade: 'A+' },
    { name: 'ORAL', halfYearly: 48, total: 48, grandTotal: 48, max: 60, grade: 'B+' },
    { name: 'VEGETABLE', halfYearly: 55, total: 55, grandTotal: 55, max: 60, grade: 'A+' }
  ]);

  const [coScholastic, setCoScholastic] = useState([
    { name: 'UNIFORM', term1: 'A+', term2: '' },
    { name: 'ACTIVITIES', term1: 'A+', term2: '' },
    { name: 'DIGITAL CLASS', term1: 'A', term2: '' },
    { name: 'WRITTENSKILLS', term1: 'B', term2: '' },
    { name: 'SPEAKING SKILLS', term1: 'C', term2: '' }
  ]);

  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const addSubject = () => setSubjects([...subjects, { name: '', halfYearly: 0, total: 0, grandTotal: 0, max: 60, grade: '' }]);
  const removeSubject = (index: number) => setSubjects(subjects.filter((_, i) => i !== index));

  const totalMarks = subjects.reduce((acc, s) => acc + Number(s.grandTotal), 0);
  const totalMax = subjects.reduce((acc, s) => acc + Number(s.max), 0);
  const percentage = totalMax > 0 ? (totalMarks / totalMax) * 100 : 0;

  const getGrade = (p: number) => {
    if (p >= 90) return 'A+';
    if (p >= 80) return 'A';
    if (p >= 70) return 'B+';
    if (p >= 60) return 'B';
    if (p >= 50) return 'C';
    return 'D';
  };

  const validateInputs = () => {
    const errors: string[] = [];

    // Date validation
    const dateRegex = /^(\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})$/;
    if (details.dob && !dateRegex.test(details.dob)) {
      errors.push("Date of Birth must be in DD/MM/YYYY or YYYY-MM-DD format.");
    }

    // Attendance validation
    if (details.attendance && !/^\d+\/\d+$/.test(details.attendance)) {
      errors.push("Attendance must be in 'Obtained/Total' format (e.g., 150/160).");
    }

    // Subjects validation
    subjects.forEach((sub, index) => {
      const subjectName = sub.name || `Subject ${index + 1}`;
      
      if (sub.max <= 0) {
        errors.push(`${subjectName}: Max marks must be greater than 0.`);
      }
      if (sub.grandTotal < 0 || sub.grandTotal > sub.max) {
        errors.push(`${subjectName}: Grand Total (${sub.grandTotal}) must be between 0 and Max Marks (${sub.max}).`);
      }
      if (sub.halfYearly < 0 || sub.halfYearly > sub.max) {
        errors.push(`${subjectName}: Half Yearly marks cannot exceed Max Marks.`);
      }
      if (sub.total < 0 || sub.total > sub.max) {
        errors.push(`${subjectName}: Total marks cannot exceed Max Marks.`);
      }
      if (sub.grade && !/^[A-Za-z][+-]?$/.test(sub.grade)) {
        errors.push(`${subjectName}: Grade must be a valid letter grade (e.g., A+, B, C-).`);
      }
    });

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleDownload = async () => {
    if (!validateInputs()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setIsDownloading(true);
      await generatePdf('marksheet-preview', `${details.studentName || 'Student'}_Marksheet`);
      
      if (user) {
        const fileName = `${details.studentName || 'Student'}_Marksheet.pdf`;
        await recordDownload(user.uid, 'Marksheet Generator', fileName);
      }
    } catch (error) {
      console.error("Download failed:", error);
      // alert("Failed to generate PDF. If you uploaded an image, try using a different one or wait a moment.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <GraduationCap className="w-8 h-8 text-primary" />
        </div>
        <motion.h1 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          whileHover={{ scale: 1.02 }}
          className="text-3xl font-display font-bold text-slate-900 mb-2 cursor-default"
        >
          Marksheet Generator
        </motion.h1>
        <p className="text-slate-500">Enter subjects and marks to generate a professional marksheet with auto-calculations.</p>
      </div>

      {validationErrors.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-red-50 border border-red-200 text-red-600 p-6 rounded-2xl shadow-sm"
        >
          <h3 className="font-bold mb-2 flex items-center">
            <Info className="w-5 h-5 mr-2" /> Please fix the following errors:
          </h3>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="font-bold text-slate-900 flex items-center">
              <Calculator className="w-5 h-5 mr-2 text-primary" /> School & Student Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Tooltip text="Enter the full name of the school">
                <input 
                  placeholder="School Name" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.schoolName}
                  onChange={(e) => setDetails({...details, schoolName: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter board affiliation details">
                <input 
                  placeholder="Affiliation Info" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.affiliation}
                  onChange={(e) => setDetails({...details, affiliation: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter phone number and email">
                <input 
                  placeholder="Contact Info" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.contact}
                  onChange={(e) => setDetails({...details, contact: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter school website URL">
                <input 
                  placeholder="Website" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.website}
                  onChange={(e) => setDetails({...details, website: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the academic year (e.g., 2023-2024)">
                <input 
                  placeholder="Session (e.g. 2019-2020)" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.session}
                  onChange={(e) => setDetails({...details, session: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the student's class/grade">
                <input 
                  placeholder="Class" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.class}
                  onChange={(e) => setDetails({...details, class: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the student's full name">
                <input 
                  placeholder="Student Name" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.studentName}
                  onChange={(e) => setDetails({...details, studentName: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the mother's full name">
                <input 
                  placeholder="Mother's Name" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.motherName}
                  onChange={(e) => setDetails({...details, motherName: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the father's full name">
                <input 
                  placeholder="Father's Name" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.fatherName}
                  onChange={(e) => setDetails({...details, fatherName: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the student's residential address">
                <input 
                  placeholder="Address" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.address}
                  onChange={(e) => setDetails({...details, address: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the student's roll number">
                <input 
                  placeholder="Roll No" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.rollNo}
                  onChange={(e) => setDetails({...details, rollNo: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the student's admission number">
                <input 
                  placeholder="Admission No" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.admissionNo}
                  onChange={(e) => setDetails({...details, admissionNo: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter the student's date of birth">
                <input 
                  placeholder="Date of Birth" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.dob}
                  onChange={(e) => setDetails({...details, dob: e.target.value})}
                />
              </Tooltip>
              <Tooltip text="Enter attendance record (e.g., 150/160)">
                <input 
                  placeholder="Attendance (e.g. 0/160)" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={details.attendance}
                  onChange={(e) => setDetails({...details, attendance: e.target.value})}
                />
              </Tooltip>
              <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                    School Logo <Info className="w-3 h-3 inline text-slate-400" />
                  </label>
                  <Tooltip text="Upload the school's logo image">
                    <input 
                      type="file" 
                      accept="image/*"
                      className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setDetails({...details, logo: URL.createObjectURL(e.target.files[0])});
                        }
                      }}
                    />
                  </Tooltip>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                    Student Photo <Info className="w-3 h-3 inline text-slate-400" />
                  </label>
                  <Tooltip text="Upload the student's passport photo">
                    <input 
                      type="file" 
                      accept="image/*"
                      className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setDetails({...details, photo: URL.createObjectURL(e.target.files[0])});
                        }
                      }}
                    />
                  </Tooltip>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-900">Scholastic Areas (Subjects)</h3>
              <button onClick={addSubject} className="text-primary font-bold text-sm flex items-center hover:underline">
                <Plus className="w-4 h-4 mr-1" /> Add Subject
              </button>
            </div>
            <div className="space-y-4">
              {subjects.map((sub, i) => (
                <div key={i} className="grid grid-cols-7 gap-2 items-center">
                  <div className="col-span-2">
                    <Tooltip text="Enter the subject name (e.g., Math, Science)">
                      <input 
                        placeholder="Subject" 
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                        value={sub.name}
                        onChange={(e) => {
                          const newSubs = [...subjects];
                          newSubs[i].name = e.target.value;
                          setSubjects(newSubs);
                        }}
                      />
                    </Tooltip>
                  </div>
                  <Tooltip text="Marks obtained in Half Yearly exams">
                    <input 
                      type="number"
                      placeholder="Half Yearly" 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={sub.halfYearly}
                      onChange={(e) => {
                        const newSubs = [...subjects];
                        newSubs[i].halfYearly = Number(e.target.value);
                        setSubjects(newSubs);
                      }}
                    />
                  </Tooltip>
                  <Tooltip text="Total marks obtained in the subject">
                    <input 
                      type="number"
                      placeholder="Total" 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={sub.total}
                      onChange={(e) => {
                        const newSubs = [...subjects];
                        newSubs[i].total = Number(e.target.value);
                        setSubjects(newSubs);
                      }}
                    />
                  </Tooltip>
                  <Tooltip text="Grand total marks obtained">
                    <input 
                      type="number"
                      placeholder="Grand Total" 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={sub.grandTotal}
                      onChange={(e) => {
                        const newSubs = [...subjects];
                        newSubs[i].grandTotal = Number(e.target.value);
                        setSubjects(newSubs);
                      }}
                    />
                  </Tooltip>
                  <Tooltip text="Maximum possible marks for this subject">
                    <input 
                      type="number"
                      placeholder="Max" 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={sub.max}
                      onChange={(e) => {
                        const newSubs = [...subjects];
                        newSubs[i].max = Number(e.target.value);
                        setSubjects(newSubs);
                      }}
                    />
                  </Tooltip>
                  <div className="flex items-center space-x-2">
                    <Tooltip text="Grade obtained (e.g., A+, B)">
                      <input 
                        placeholder="Grade" 
                        className="w-12 px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                        value={sub.grade}
                        onChange={(e) => {
                          const newSubs = [...subjects];
                          newSubs[i].grade = e.target.value;
                          setSubjects(newSubs);
                        }}
                      />
                    </Tooltip>
                    <Tooltip text="Remove this subject">
                      <button onClick={() => removeSubject(i)} className="text-red-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-6">Co-Scholastic Areas</h3>
            <div className="space-y-4">
              {coScholastic.map((item, i) => (
                <div key={i} className="grid grid-cols-3 gap-4 items-center">
                  <span className="text-sm font-bold text-slate-600">{item.name}</span>
                  <Tooltip text={`Enter Term-I grade for ${item.name}`}>
                    <input 
                      placeholder="Term-I" 
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={item.term1}
                      onChange={(e) => {
                        const newCo = [...coScholastic];
                        newCo[i].term1 = e.target.value;
                        setCoScholastic(newCo);
                      }}
                    />
                  </Tooltip>
                  <Tooltip text={`Enter Term-II grade for ${item.name}`}>
                    <input 
                      placeholder="Term-II" 
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                      value={item.term2}
                      onChange={(e) => {
                        const newCo = [...coScholastic];
                        newCo[i].term2 = e.target.value;
                        setCoScholastic(newCo);
                      }}
                    />
                  </Tooltip>
                </div>
              ))}
            </div>
          </div>

          <Tooltip text="Generate and download the marksheet as a PDF file">
            <button 
              onClick={handleDownload}
              disabled={isDownloading}
              className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:bg-secondary shadow-lg shadow-primary/20 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isDownloading ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Generating PDF...</>
              ) : (
                <><Download className="w-5 h-5 mr-2" /> Download Marksheet PDF</>
              )}
            </button>
          </Tooltip>
        </div>

        <div className="bg-slate-200 p-4 md:p-8 rounded-[2.5rem] flex items-center justify-center overflow-x-auto">
          <div 
            id="marksheet-preview"
            className="bg-white w-full min-w-[800px] p-8 text-slate-900 flex flex-col shadow-2xl relative"
            style={{ fontFamily: 'serif' }}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center border-2 border-primary overflow-hidden">
                {details.logo ? (
                  <img src={details.logo} alt="Logo" className="w-full h-full object-cover" crossOrigin="anonymous" />
                ) : (
                  <GraduationCap className="w-12 h-12 text-slate-300" />
                )}
              </div>
              <div className="flex-1 text-center px-4">
                <h2 className="text-3xl font-bold text-slate-900 mb-1">{details.schoolName}</h2>
                <p className="text-sm font-bold">{details.affiliation}</p>
                <p className="text-xs">{details.contact}</p>
                <p className="text-xs">Visit us : <span className="text-blue-600 underline">{details.website}</span></p>
                <div className="mt-4">
                  <h3 className="text-xl font-bold uppercase tracking-wider">Academic Report</h3>
                  <p className="font-bold">Academic Session : {details.session}</p>
                  <p className="font-bold">Class : {details.class}</p>
                </div>
              </div>
              <div className="w-24 h-28 border-2 border-slate-200 flex items-center justify-center overflow-hidden bg-slate-50">
                {details.photo ? (
                  <img src={details.photo} alt="Student" className="w-full h-full object-cover" crossOrigin="anonymous" />
                ) : (
                  <div className="text-xs text-slate-400 text-center px-2">Student Photo</div>
                )}
              </div>
            </div>

            {/* Student Info */}
            <div className="grid grid-cols-2 gap-x-12 gap-y-1 mb-6 text-sm border-t-2 border-slate-100 pt-4">
              <div className="flex">
                <span className="w-32 font-bold">Name of Student</span>
                <span className="font-bold">: {details.studentName}</span>
              </div>
              <div className="flex">
                <span className="w-32 font-bold">Roll No.</span>
                <span className="font-bold">: {details.rollNo}</span>
              </div>
              <div className="flex">
                <span className="w-32 font-bold">Mother's Name</span>
                <span className="font-bold">: {details.motherName}</span>
              </div>
              <div className="flex">
                <span className="w-32 font-bold">Admission No</span>
                <span className="font-bold">: {details.admissionNo}</span>
              </div>
              <div className="flex">
                <span className="w-32 font-bold">Father's Name</span>
                <span className="font-bold">: {details.fatherName}</span>
              </div>
              <div className="flex">
                <span className="w-32 font-bold">Date of Birth</span>
                <span className="font-bold">: {details.dob}</span>
              </div>
              <div className="flex col-span-2">
                <span className="w-32 font-bold">Address</span>
                <span className="font-bold">: {details.address}</span>
              </div>
            </div>

            {/* Scholastic Areas Table */}
            <div className="mb-6">
              <table className="w-full border-2 border-slate-900">
                <thead>
                  <tr className="bg-blue-50">
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-left" rowSpan={2}>Scholastic Areas</th>
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-center" colSpan={2}>Term I</th>
                    <th className="border-b-2 border-slate-900 p-1 text-center" colSpan={2}>Overall</th>
                  </tr>
                  <tr className="bg-white">
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-center text-[10px]">HALF YEARLY</th>
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-center text-[10px]">Total</th>
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-center text-[10px]">Grand Total</th>
                    <th className="border-b-2 border-slate-900 p-1 text-center text-[10px]">Grade</th>
                  </tr>
                  <tr className="bg-white">
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-left text-lg">Subject</th>
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-center">Max</th>
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-center">Obt.</th>
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-center">Max</th>
                    <th className="border-b-2 border-slate-900 p-1 text-center">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((sub, i) => (
                    <tr key={i}>
                      <td className="border-r-2 border-b border-slate-900 p-1 font-bold uppercase">{sub.name}</td>
                      <td className="border-r-2 border-b border-slate-900 p-1 text-center">{sub.max}</td>
                      <td className="border-r-2 border-b border-slate-900 p-1 text-center">{sub.grandTotal}</td>
                      <td className="border-r-2 border-b border-slate-900 p-1 text-center">{sub.max}</td>
                      <td className="border-b border-slate-900 p-1 text-center font-bold">{sub.grade}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-orange-100">
                    <td className="border-r-2 border-slate-900 p-1 font-bold text-center">Attendance</td>
                    <td className="border-r-2 border-slate-900 p-1 text-center font-bold">{details.attendance}</td>
                    <td className="border-r-2 border-slate-900 p-1 font-bold text-center bg-orange-100">Total Marks</td>
                    <td className="border-r-2 border-slate-900 p-1 text-center font-bold">{totalMarks} / {totalMax}</td>
                    <td className="border-r-2 border-slate-900 p-1 font-bold text-center bg-orange-100">
                      <div className="flex justify-between px-2">
                        <span>Percentage</span>
                        <span>{percentage.toFixed(2)}%</span>
                        <span>Grade</span>
                        <span>{getGrade(percentage)}</span>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Co-Scholastic Table */}
            <div className="mb-8">
              <table className="w-full border-2 border-slate-900">
                <thead>
                  <tr className="bg-blue-50">
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-left uppercase text-xs">CO-SCHOLASTIC : (3 POINT GRADING SCALE A,B,C)</th>
                    <th className="border-r-2 border-b-2 border-slate-900 p-1 text-center w-24">Term-I</th>
                    <th className="border-b-2 border-slate-900 p-1 text-center w-24">Term-II</th>
                  </tr>
                </thead>
                <tbody>
                  {coScholastic.map((item, i) => (
                    <tr key={i}>
                      <td className="border-r-2 border-b border-slate-900 p-1 text-xs font-bold">{item.name}</td>
                      <td className="border-r-2 border-b border-slate-900 p-1 text-center font-bold">{item.term1}</td>
                      <td className="border-b border-slate-900 p-1 text-center font-bold">{item.term2}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Promo Footer */}
            <div className="bg-slate-900 text-white text-center py-2 mb-8">
              <p className="text-xl font-bold">To Get This Exam Result Software Visit : www.resulthosting.net</p>
            </div>

            {/* Signatures */}
            <div className="flex justify-between items-end mt-auto pt-8">
              <div className="text-center border-t border-slate-900 pt-1 w-48 italic font-bold">Sign. of Class Teacher</div>
              <div className="text-center border-t border-slate-900 pt-1 w-48 italic font-bold">Sign. Of Principal</div>
              <div className="text-center border-t border-slate-900 pt-1 w-48 italic font-bold">Sign. of Manager</div>
            </div>

            {/* Watermark background */}
            {details.logo && (
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                <img src={details.logo} alt="Watermark" className="w-[80%] grayscale" crossOrigin="anonymous" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
