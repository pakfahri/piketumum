
import React from 'react';

const iconProps = {
  className: "w-5 h-5 inline-block mr-2",
  viewBox: "0 0 20 20",
  fill: "currentColor"
};

export const ProcessIcon = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
);

export const GenerateIcon = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.707-10.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L9.414 11H13a1 1 0 100-2H9.414l1.293-1.293z" clipRule="evenodd" />
  </svg>
);

export const SaveIcon = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v12l-5-3-5 3V4z" />
  </svg>
);

export const HistoryIcon = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
  </svg>
);

export const ExportIcon = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
  </svg>
);

export const PrintIcon = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" d="M5 4v3h10V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm10 4H5a2 2 0 00-2 2v3a2 2 0 002 2h1v-2a1 1 0 011-1h6a1 1 0 011 1v2h1a2 2 0 002-2v-3a2 2 0 00-2-2z" clipRule="evenodd" />
  </svg>
);

export const PrintIconSimple = () => (
    <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 4v3h10V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm10 4H5a2 2 0 00-2 2v3a2 2 0 002 2h1v-2a1 1 0 011-1h6a1 1 0 011 1v2h1a2 2 0 002-2v-3a2 2 0 00-2-2z" clipRule="evenodd" />
    </svg>
);

export const TrashIcon = () => (
    <svg className="w-4 h-4 text-red-400 hover:text-red-600" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);
