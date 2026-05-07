import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuth from "../context/useAuth";
import { UserPlus, Mail, Lock, User, Briefcase, Hash, AlertCircle, BookOpen, GraduationCap, Layers } from "lucide-react";
import { motion } from "framer-motion";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "", email: "", password: "", role: "student",
    branch: "CSE", year: "TE", division: "A", rollNo: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(formData);
      navigate("/");
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (Array.isArray(backendErrors) && backendErrors.length > 0) {
        setError(backendErrors[0].message || "Registration failed");
      } else {
        setError(err.response?.data?.message || "Registration failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-16 px-6 bg-slate-50 flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-0 w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-white rounded-2xl shadow-lg border border-slate-100 p-8 md:p-10">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-primary/10 rounded-xl text-primary mb-5">
            <UserPlus size={28} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-1">Create Your Account</h2>
          <p className="text-slate-500 text-sm">Register for MIT AOE Attendance Portal</p>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm font-medium">
            <AlertCircle size={18} /> {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" name="name" required className="input-field pl-11" placeholder="Enter your full name" value={formData.name} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="email" name="email" required className="input-field pl-11" placeholder="your.email@mitaoe.edu.in" value={formData.email} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="password" name="password" required className="input-field pl-11" placeholder="••••••••" value={formData.password} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Role</label>
            <div className="relative">
              <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <select name="role" className="input-field pl-11 appearance-none cursor-pointer" value={formData.role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="teacher">Faculty</option>
              </select>
            </div>
          </div>

          {formData.role === "student" && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Roll Number</label>
                <div className="relative">
                  <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type="text" name="rollNo" required className="input-field pl-11" placeholder="e.g. 123" value={formData.rollNo} onChange={handleChange} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Branch</label>
                <div className="relative">
                  <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <select name="branch" className="input-field pl-11 appearance-none cursor-pointer" value={formData.branch} onChange={handleChange}>
                    <option value="CSE">Computer Science</option>
                    <option value="DS">Data Science</option>
                    <option value="AIML">AI & Machine Learning</option>
                    <option value="IT">Information Tech</option>
                    <option value="ECE">Electronics (ECE)</option>
                    <option value="SF">Software Eng</option>
                    <option value="ENTC">Electronics (ENTC)</option>
                    <option value="CIVIL">Civil Eng</option>
                    <option value="MECH">Mechanical Eng</option>
                    <option value="CHEM">Chemical Eng</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Year</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <select name="year" className="input-field pl-11 appearance-none cursor-pointer" value={formData.year} onChange={handleChange}>
                    <option value="FE">First Year</option>
                    <option value="SE">Second Year</option>
                    <option value="TE">Third Year</option>
                    <option value="BE">Final Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Division</label>
                <div className="relative">
                  <Layers className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type="text" name="division" required maxLength="2" className="input-field pl-11 uppercase" placeholder="e.g. A" value={formData.division} onChange={handleChange} />
                </div>
              </div>
            </>
          )}

          <div className="col-span-1 md:col-span-2 mt-2">
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </div>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-slate-500 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
