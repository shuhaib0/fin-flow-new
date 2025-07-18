
import { Font } from '@react-pdf/renderer';

// This file is responsible for registering fonts for PDF generation.
// It should be imported once in the PDF document component.

Font.register({
  family: 'Inter',
  fonts: [
    { 
      src: 'https://fonts.gstatic.com/s/inter/v13/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7.woff2', 
      fontWeight: 400 
    },
    { 
      src: 'https://fonts.gstatic.com/s/inter/v13/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7.woff2', 
      fontWeight: 'bold' 
    },
  ],
});
