import StudentDashboard from './pages/StudentDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import { USER_TYPE, USER_PROFILE } from './userConfig';
import './App.css';

const isStudent = USER_TYPE === 'student';
const activeProfile = USER_PROFILE[USER_TYPE] ?? USER_PROFILE.student;

function App() {
  return (
    <main className="app-shell">
      {isStudent ? <StudentDashboard /> : <InstructorDashboard />}
    </main>
  );
}

export default App;
