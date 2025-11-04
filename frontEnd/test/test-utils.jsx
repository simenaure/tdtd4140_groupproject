import React from 'react';

import { render as rtlRender } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';

function render(ui, { ...renderOptions } = {}) {
  function Wrapper({ children }) {
    return <ChakraProvider>{children}</ChakraProvider>;
  }
  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
}

// re-export everything
export * from '@testing-library/react';
// override render method
export { render };
