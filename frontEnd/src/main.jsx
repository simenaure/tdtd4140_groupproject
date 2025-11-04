import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { ChakraProvider, ColorModeProvider } from "@chakra-ui/react";

ReactDOM.createRoot(document.getElementById('root')).render(
  <ChakraProvider>
    <ColorModeProvider>
      <React.StrictMode>
        <App />
      </React.StrictMode>
    </ColorModeProvider>
  </ChakraProvider>,
);