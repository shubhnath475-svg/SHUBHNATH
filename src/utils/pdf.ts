import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generatePdf = async (elementId: string, fileName: string, format: string = 'a4') => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', format);
  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  pdf.save(`${fileName}.pdf`);
};

export const generateA4PhotoSheet = async (photoDataUrl: string, count: number = 30) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  
  // Passport size: 35mm x 45mm
  let photoWidth = 35;
  let photoHeight = 45;
  let marginX = 10;
  let marginY = 20;
  let gap = 2;
  let currentX = marginX;
  let currentY = marginY;

  // Special case for 6 photos in one line
  if (count === 6) {
    // To fit 6 photos of 35mm in one line (210mm width), we need 0 margin and 0 gap
    // or slightly smaller photos. Let's use 33mm to allow for small gaps and margins.
    photoWidth = 33;
    photoHeight = 43;
    gap = 1;
    const totalWidthNeeded = (photoWidth * 6) + (gap * 5);
    marginX = (pageWidth - totalWidthNeeded) / 2;
    marginY = 20; // Top margin
    currentX = marginX;
    currentY = marginY;
  } else {
    currentX = marginX;
    currentY = marginY;
  }

  for (let i = 0; i < count; i++) {
    if (count !== 6 && currentX + photoWidth > pageWidth - marginX) {
      currentX = marginX;
      currentY += photoHeight + gap;
    }

    if (currentY + photoHeight > pageHeight - marginY) {
      pdf.addPage();
      currentX = marginX;
      currentY = marginY;
    }

    pdf.addImage(photoDataUrl, 'JPEG', currentX, currentY, photoWidth, photoHeight);
    pdf.rect(currentX, currentY, photoWidth, photoHeight); // Border
    
    currentX += photoWidth + gap;
  }

  pdf.save('passport-photos.pdf');
};
