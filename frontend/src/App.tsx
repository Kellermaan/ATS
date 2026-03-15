import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/MainLayout';
import CandidateList from './pages/CandidateList';
import CandidateDetail from './pages/CandidateDetail';
import ResumeUpload from './pages/ResumeUpload';
import QuestionnaireManager from './pages/QuestionnaireManager';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="candidates" element={<CandidateList />} />
        <Route path="candidates/:id" element={<CandidateDetail />} />
        <Route path="upload" element={<ResumeUpload />} />
        <Route path="questionnaires" element={<QuestionnaireManager />} />
      </Route>
    </Routes>
  );
}

export default App;
