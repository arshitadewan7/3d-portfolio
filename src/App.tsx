import React from 'react';
import FolderContainer from './components/Folder/FolderContainer';
import { documentsData } from './data/documents';

const App: React.FC = () => {
  return (
    <div className="app">
      <FolderContainer documents={documentsData} />
    </div>
  );
};

export default App;