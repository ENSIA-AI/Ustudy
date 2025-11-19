import AppRoutes from "./routes/AppRoutes"
import {AuthProvider} from './context/AuthContext'
import { initializeData } from "./utils/storage";

initializeData(); // 
import './App.css';
function App() {
  return (
    <AuthProvider>
      <AppRoutes/>
    </AuthProvider>
    
  )
}
export default App;
