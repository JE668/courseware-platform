import { ConsoleLayout } from './components/ConsoleLayout';
import { CoursewareSelector } from './components/CoursewareSelector';
import { LoginScreen } from './components/LoginScreen';
import { RoomCreator } from './components/RoomCreator';
import { useConsoleStore } from './store/consoleStore';

function App() {
  const { isAuthenticated, currentCourseware, currentRoom, setCurrentCourseware, setCurrentRoom } = useConsoleStore();

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => {}} />;
  }

  if (!currentCourseware) {
    return <CoursewareSelector onSelect={setCurrentCourseware} />;
  }

  if (!currentRoom) {
    return <RoomCreator courseware={currentCourseware} onCreate={setCurrentRoom} />;
  }

  return <ConsoleLayout courseware={currentCourseware} />;
}

export default App;