import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import LoginPage from './Pages/LoginPage';
import HomePage from './/Pages/HomePage';
import NewActivity from './Pages/NewActivity';
import Registration from './Pages/Registration';
import MyPage from './Pages/MyPage';
import Activity from './Pages/Activity';
import Admin from './Pages/Admin';
import HandleReport from './Pages/HandleReport';
import Queue from './Pages/Queue';

function App() {

  //<Route path="/bruker" element={<User/>} />
    return (
    <Router>
      <Routes>
        <Route path="/" exact element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/newactivity" element={<NewActivity />} />
        <Route path="/registration" element={<Registration/>} />
        <Route path="/mypage" element={<MyPage/>} />
        <Route path="/activity/:activityID" element={<Activity/>} />
        <Route path="/admin" element={<Admin/>} />
        <Route path="/handleReport" element={<HandleReport/>} />
        <Route path="/queue/:queueID" element={<Queue/>} />
        <Route path="/favorites/:userID" element={<Queue/>} />
        {/* Add more routes here */}
      </Routes>
    </Router>
  );
}

export default App