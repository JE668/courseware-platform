import React from 'react';
import { ConsoleLayout } from './components/ConsoleLayout';
import { CoursewareSelector } from './components/CoursewareSelector';
import { LoginScreen } from './components/LoginScreen';
import { RoomCreator } from './components/RoomCreator';
import { SetupScreen } from './components/SetupScreen';
import { useConsoleStore } from './store/consoleStore';

function App() {
  const {
    isAuthenticated,
    setupNeeded,
    checkSetupStatus,
    currentCourseware,
    currentRoom,
    setCurrentCourseware,
    setCurrentRoom,
  } = useConsoleStore();

  React.useEffect(() => {
    if (!isAuthenticated) {
      checkSetupStatus();
    }
  }, [isAuthenticated, checkSetupStatus]);

  if (!isAuthenticated) {
    if (setupNeeded) {
      return <SetupScreen />;
    }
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
