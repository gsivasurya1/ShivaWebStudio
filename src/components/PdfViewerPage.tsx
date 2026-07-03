import React from 'react';
import { ArrowLeft, Download, ExternalLink, FileText, Info } from 'lucide-react';

interface PdfViewerPageProps {
  pdfUrl: string;
  pdfTitle: string;
  onBack: () => void;
}

export default function PdfViewerPage({ pdfUrl, pdfTitle, onBack }: PdfViewerPageProps) {
  // Helper to resolve URL
  const resolveUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return url; // relative path `/uploads/...` which resolves correctly
  };

  const fileUrl = resolveUrl(pdfUrl);

  const handleDownload = () => {
    // Create a temporary hidden link and click it to trigger direct browser download
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = pdfTitle.endsWith('.pdf') ? pdfTitle : `${pdfTitle}.pdf`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-grow bg-slate-100 py-8 sm:py-12 flex flex-col" id="pdf-viewer-container">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-grow flex flex-col">
        {/* Actions header */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" id="pdf-viewer-header">
          <div className="flex items-center space-x-3 overflow-hidden">
            <button
              onClick={onBack}
              className="p-2 hover:bg-slate-100 text-slate-600 hover:text-slate-900 rounded-lg transition-colors cursor-pointer"
              id="pdf-back-btn"
              title="Go Back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="overflow-hidden">
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded uppercase tracking-wider block w-max">
                Study Material
              </span>
              <h2 className="font-semibold text-slate-900 text-sm sm:text-base leading-tight truncate mt-1">
                {pdfTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownload}
              className="inline-flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 cursor-pointer"
              id="pdf-download-action-btn"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
            
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center space-x-1.5 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
              id="pdf-open-new-tab"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Embedded viewer frame */}
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-md flex-grow flex flex-col min-h-[60vh] relative" id="pdf-frame-wrapper">
          {/* Native viewer embed */}
          <iframe
            src={`${fileUrl}#toolbar=1`}
            className="w-full flex-grow border-none rounded-b-3xl"
            title={pdfTitle}
            id="pdf-iframe-renderer"
          />

          {/* Fallback info bar displayed primarily for mobile where inline PDFs can have restricted views */}
          <div className="bg-slate-50 border-t border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3" id="pdf-fallback-info">
            <div className="flex items-center space-x-2 text-slate-600">
              <Info className="h-4 w-4 text-blue-500 flex-shrink-0" />
              <span>If the PDF does not display properly above, click download to save it to your device.</span>
            </div>
            <button
              onClick={handleDownload}
              className="text-blue-600 hover:text-blue-700 font-semibold flex items-center space-x-1"
            >
              <span>Direct Download link</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
